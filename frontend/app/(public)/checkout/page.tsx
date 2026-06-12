"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useForm } from "@tanstack/react-form"
import { useQueryClient } from "@tanstack/react-query"
import { useSession } from "next-auth/react"
import { Loader2, MapPin, Plus, CreditCard, Banknote } from "lucide-react"
import { toast } from "sonner"

import { useCart } from "@/components/storefront/cart/cart-provider"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  addressFormSchema,
  emptyAddressForm,
  type AddressFormData,
} from "@/lib/address-form-schema"
import { getSafeImageSrc } from "@/lib/product-image"
import { formatInrPrice } from "@/lib/cart"
import { useCreateOrder } from "@/api-server/hooks/order-hooks"
import { createAddress, getAddresses } from "@/api-server/services/order-services"
import {
  createRazorpayOrder,
  verifyPayment,
  codPayment,
} from "@/api-server/services/payment-services"
import { refreshProductStockCaches } from "@/lib/refresh-product-stock"

function fieldError(errors: unknown[]) {
  const first = errors[0]
  if (typeof first === "string") return first
  if (first && typeof first === "object" && "message" in first) {
    return String((first as { message: unknown }).message)
  }
  return undefined
}

function isFieldInvalid(
  meta: { isTouched: boolean; isBlurred: boolean; errors: unknown[] },
  submissionAttempts: number
) {
  const hasError = meta.errors.length > 0
  const shouldShow = meta.isTouched || meta.isBlurred || submissionAttempts > 0
  return hasError && shouldShow
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const createOrderMutation = useCreateOrder()
  const { data: session } = useSession()
  const { items, lines, subtotal, count, clearCart } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay")
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const addressForm = useForm({
    defaultValues: emptyAddressForm satisfies AddressFormData,
    validators: {
      onChange: addressFormSchema,
      onSubmit: addressFormSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const res = await createAddress({
          ...value,
          address_line2: value.address_line2 || undefined,
          country: "India",
        })
        addressForm.reset()
        setAddresses((prev) => [...prev, res.data])
        setSelectedAddressId(res.data.id)
        setShowAddressForm(false)
        toast.success("Address added")
      } catch {
        toast.error("Failed to add address")
      }
    },
  })

  useEffect(() => {
    if (!session?.accessToken) {
      router.push("/auth/login")
      return
    }
    loadAddresses()
  }, [session, router])

  async function loadAddresses() {
    try {
      const res = await getAddresses()
      setAddresses(res.data)
      const defaultAddr = res.data.find((a) => a.is_default)
      if (defaultAddr) setSelectedAddressId(defaultAddr.id)
    } catch {
      // no addresses yet
    } finally {
      setIsLoading(false)
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      toast.error("Please select a shipping address")
      return
    }

    setIsPlacingOrder(true)
    try {
      const orderRes = await createOrderMutation.mutateAsync({
        address_id: selectedAddressId,
        payment_method: paymentMethod,
      })
      const order = orderRes.data

      if (paymentMethod === "cod") {
        await codPayment(order.id)
        clearCart()
        await refreshProductStockCaches(queryClient, router)
        toast.success("Order placed successfully!")
        router.push(`/orders/${order.id}`)
        return
      }

      const razorpayRes = await createRazorpayOrder(order.id)
      const { razorpay_order_id, amount } = razorpayRes.data

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount * 100,
        currency: "INR",
        name: "E-Store",
        description: `Order ${order.order_number}`,
        order_id: razorpay_order_id,
        handler: async function (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) {
          try {
            await verifyPayment(response)
            clearCart()
            await refreshProductStockCaches(queryClient, router)
            toast.success("Payment successful!")
            router.push(`/orders/${order.id}`)
          } catch {
            toast.error("Payment verification failed")
            router.push(`/orders/${order.id}`)
          }
        },
        modal: {
          ondismiss: function () {
            toast.info("Payment cancelled")
            router.push(`/orders/${order.id}`)
          },
        },
        prefill: {
          name: session?.user?.name || "",
          email: session?.user?.email || "",
          contact: "",
        },
        theme: { color: "#1a1a2e" },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch {
      toast.error("Failed to place order")
    } finally {
      setIsPlacingOrder(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (count === 0 && !isPlacingOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add some items before checking out.</p>
        <Button asChild className="mt-6">
          <a href="/products">Browse products</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-5">
      <div className="lg:col-span-3 space-y-6">
        <h1 className="text-2xl font-bold">Checkout</h1>

        <section>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MapPin className="h-5 w-5" /> Shipping Address
          </h2>
          <Separator className="my-3" />

          {addresses.length > 0 && !showAddressForm ? (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex cursor-pointer rounded-lg border p-4 transition-colors ${
                    selectedAddressId === addr.id
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={addr.id}
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-1 mr-3"
                  />
                  <div className="text-sm">
                    <p className="font-medium">{addr.full_name}</p>
                    <p className="text-muted-foreground">{addr.phone_number}</p>
                    <p className="text-muted-foreground">
                      {addr.address_line1}
                      {addr.address_line2 ? `, ${addr.address_line2}` : ""}
                    </p>
                    <p className="text-muted-foreground">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                </label>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddressForm(true)}
              >
                <Plus className="mr-1 h-4 w-4" /> Add new address
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                e.stopPropagation()
                addressForm.handleSubmit()
              }}
              className="space-y-3 rounded-lg border p-4"
            >
              <addressForm.Subscribe selector={(state) => state.submissionAttempts}>
                {(submissionAttempts) => (
                  <FieldGroup className="gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <addressForm.Field
                        name="full_name"
                        validators={{
                          onChange: addressFormSchema.shape.full_name,
                          onBlur: addressFormSchema.shape.full_name,
                        }}
                      >
                        {(field) => {
                          const isInvalid = isFieldInvalid(
                            field.state.meta,
                            submissionAttempts
                          )
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor="checkout-full-name">
                                Full Name
                              </FieldLabel>
                              <Input
                                id="checkout-full-name"
                                name={field.name}
                                autoComplete="name"
                                maxLength={150}
                                value={field.state.value}
                                onChange={(e) => field.handleChange(e.target.value)}
                                onBlur={field.handleBlur}
                                aria-invalid={isInvalid}
                              />
                              {isInvalid ? (
                                <FieldDescription className="text-destructive">
                                  {fieldError(field.state.meta.errors)}
                                </FieldDescription>
                              ) : null}
                            </Field>
                          )
                        }}
                      </addressForm.Field>

                      <addressForm.Field
                        name="phone_number"
                        validators={{
                          onChange: addressFormSchema.shape.phone_number,
                          onBlur: addressFormSchema.shape.phone_number,
                        }}
                      >
                        {(field) => {
                          const isInvalid = isFieldInvalid(
                            field.state.meta,
                            submissionAttempts
                          )
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor="checkout-phone">Phone</FieldLabel>
                              <Input
                                id="checkout-phone"
                                name={field.name}
                                type="tel"
                                inputMode="numeric"
                                autoComplete="tel"
                                maxLength={10}
                                placeholder="10-digit mobile number"
                                value={field.state.value}
                                onChange={(e) =>
                                  field.handleChange(e.target.value.replace(/\D/g, ""))
                                }
                                onBlur={field.handleBlur}
                                aria-invalid={isInvalid}
                              />
                              {isInvalid ? (
                                <FieldDescription className="text-destructive">
                                  {fieldError(field.state.meta.errors)}
                                </FieldDescription>
                              ) : null}
                            </Field>
                          )
                        }}
                      </addressForm.Field>
                    </div>

                    <addressForm.Field
                      name="address_line1"
                      validators={{
                        onChange: addressFormSchema.shape.address_line1,
                        onBlur: addressFormSchema.shape.address_line1,
                      }}
                    >
                      {(field) => {
                        const isInvalid = isFieldInvalid(
                          field.state.meta,
                          submissionAttempts
                        )
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor="checkout-address-line1">
                              Address Line 1
                            </FieldLabel>
                            <Input
                              id="checkout-address-line1"
                              name={field.name}
                              autoComplete="address-line1"
                              maxLength={255}
                              value={field.state.value}
                              onChange={(e) => field.handleChange(e.target.value)}
                              onBlur={field.handleBlur}
                              aria-invalid={isInvalid}
                            />
                            {isInvalid ? (
                              <FieldDescription className="text-destructive">
                                {fieldError(field.state.meta.errors)}
                              </FieldDescription>
                            ) : null}
                          </Field>
                        )
                      }}
                    </addressForm.Field>

                    <addressForm.Field
                      name="address_line2"
                      validators={{
                        onChange: addressFormSchema.shape.address_line2,
                        onBlur: addressFormSchema.shape.address_line2,
                      }}
                    >
                      {(field) => {
                        const isInvalid = isFieldInvalid(
                          field.state.meta,
                          submissionAttempts
                        )
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel htmlFor="checkout-address-line2">
                              Address Line 2 (optional)
                            </FieldLabel>
                            <Input
                              id="checkout-address-line2"
                              name={field.name}
                              autoComplete="address-line2"
                              maxLength={255}
                              value={field.state.value}
                              onChange={(e) => field.handleChange(e.target.value)}
                              onBlur={field.handleBlur}
                              aria-invalid={isInvalid}
                            />
                            {isInvalid ? (
                              <FieldDescription className="text-destructive">
                                {fieldError(field.state.meta.errors)}
                              </FieldDescription>
                            ) : null}
                          </Field>
                        )
                      }}
                    </addressForm.Field>

                    <div className="grid grid-cols-3 gap-3">
                      <addressForm.Field
                        name="city"
                        validators={{
                          onChange: addressFormSchema.shape.city,
                          onBlur: addressFormSchema.shape.city,
                        }}
                      >
                        {(field) => {
                          const isInvalid = isFieldInvalid(
                            field.state.meta,
                            submissionAttempts
                          )
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor="checkout-city">City</FieldLabel>
                              <Input
                                id="checkout-city"
                                name={field.name}
                                autoComplete="address-level2"
                                maxLength={100}
                                value={field.state.value}
                                onChange={(e) => field.handleChange(e.target.value)}
                                onBlur={field.handleBlur}
                                aria-invalid={isInvalid}
                              />
                              {isInvalid ? (
                                <FieldDescription className="text-destructive">
                                  {fieldError(field.state.meta.errors)}
                                </FieldDescription>
                              ) : null}
                            </Field>
                          )
                        }}
                      </addressForm.Field>

                      <addressForm.Field
                        name="state"
                        validators={{
                          onChange: addressFormSchema.shape.state,
                          onBlur: addressFormSchema.shape.state,
                        }}
                      >
                        {(field) => {
                          const isInvalid = isFieldInvalid(
                            field.state.meta,
                            submissionAttempts
                          )
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor="checkout-state">State</FieldLabel>
                              <Input
                                id="checkout-state"
                                name={field.name}
                                autoComplete="address-level1"
                                maxLength={100}
                                value={field.state.value}
                                onChange={(e) => field.handleChange(e.target.value)}
                                onBlur={field.handleBlur}
                                aria-invalid={isInvalid}
                              />
                              {isInvalid ? (
                                <FieldDescription className="text-destructive">
                                  {fieldError(field.state.meta.errors)}
                                </FieldDescription>
                              ) : null}
                            </Field>
                          )
                        }}
                      </addressForm.Field>

                      <addressForm.Field
                        name="pincode"
                        validators={{
                          onChange: addressFormSchema.shape.pincode,
                          onBlur: addressFormSchema.shape.pincode,
                        }}
                      >
                        {(field) => {
                          const isInvalid = isFieldInvalid(
                            field.state.meta,
                            submissionAttempts
                          )
                          return (
                            <Field data-invalid={isInvalid}>
                              <FieldLabel htmlFor="checkout-pincode">
                                Pincode
                              </FieldLabel>
                              <Input
                                id="checkout-pincode"
                                name={field.name}
                                inputMode="numeric"
                                autoComplete="postal-code"
                                maxLength={6}
                                placeholder="6 digits"
                                value={field.state.value}
                                onChange={(e) =>
                                  field.handleChange(e.target.value.replace(/\D/g, ""))
                                }
                                onBlur={field.handleBlur}
                                aria-invalid={isInvalid}
                              />
                              {isInvalid ? (
                                <FieldDescription className="text-destructive">
                                  {fieldError(field.state.meta.errors)}
                                </FieldDescription>
                              ) : null}
                            </Field>
                          )
                        }}
                      </addressForm.Field>
                    </div>
                  </FieldGroup>
                )}
              </addressForm.Subscribe>

              <div className="flex gap-2">
                <addressForm.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save & use"
                      )}
                    </Button>
                  )}
                </addressForm.Subscribe>
                {addresses.length > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddressForm(false)}
                  >
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Payment Method</h2>
          <Separator className="my-3" />
          <div className="space-y-3">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${
                paymentMethod === "razorpay"
                  ? "border-primary bg-primary/5"
                  : "hover:bg-muted/50"
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={() => setPaymentMethod("razorpay")}
                className="h-4 w-4"
              />
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Card / UPI / Net Banking</p>
                <p className="text-xs text-muted-foreground">Pay online via Razorpay</p>
              </div>
            </label>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${
                paymentMethod === "cod"
                  ? "border-primary bg-primary/5"
                  : "hover:bg-muted/50"
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="h-4 w-4"
              />
              <Banknote className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Cash on Delivery</p>
                <p className="text-xs text-muted-foreground">Pay when you receive</p>
              </div>
            </label>
          </div>
        </section>
      </div>

      <div className="lg:col-span-2">
        <div className="sticky top-24 rounded-lg border p-4">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <Separator className="my-3" />
          <ScrollArea className="max-h-64">
            <div className="space-y-3">
              {lines.map((line) => (
                <div key={line.productId} className="flex gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={getSafeImageSrc(line.imageUrl)}
                      alt={line.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{line.name}</p>
                    <p className="text-muted-foreground">Qty: {line.quantity}</p>
                  </div>
                  <p className="text-sm font-medium">
                    {formatInrPrice(line.effectivePrice * line.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
          <Separator className="my-3" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatInrPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span>{formatInrPrice(subtotal)}</span>
            </div>
          </div>

          <Button
            className="mt-4 w-full"
            size="lg"
            disabled={isPlacingOrder || !selectedAddressId}
            onClick={handlePlaceOrder}
          >
            {isPlacingOrder ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Placing order...
              </>
            ) : (
              `Place order - ${formatInrPrice(subtotal)}`
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
