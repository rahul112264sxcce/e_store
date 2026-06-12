import { Mail, MapPin, MessageCircle, Phone } from "lucide-react"

import SubBanner from "@/components/storefront/layout/sub-banner"
import ContactForm from "./contact-form"

// const contactCards = [
//     {
//         icon: Phone,
//         title: "Call us",
//         value: "+91 98420 00000",
//         helper: "Mon to Fri, 9:30 AM - 6:30 PM",
//     },
//     {
//         icon: Mail,
//         title: "Email us",
//         value: "info@flowglobal.net",
//         helper: "We reply within 24 hours",
//     },

//     {
//         icon: MapPin,
//         title: " Flow Global",
//         value: "5CJ7+GHX Christo Tower, 3A/1, junction, ",
//         helper: "Weavers Colony, Nagercoil, Tamil Nadu 629001",
//     },
// ]

export default function ContactPage() {
    return (
        <>
            <SubBanner
                eyebrow="Contact us"
                title="Let us help you find your perfect brew"
                subtitle="Have a question about an order, product, wholesale request, or anything else? Send us a message and our team will get back to you quickly."
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Contact" },
                ]}
            />
            <section className="relative overflow-hidden bg-background px-4 pb-12 pt-0 sm:px-6 lg:px-8">
                <div className="absolute left-0 top-24 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute bottom-10 right-0 -z-10 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
                <div className="mx-auto max-w-6xl">
                    {/* <div className="grid gap-5 md:grid-cols-3">
                        {contactCards.map((item) => (
                            <div
                                key={item.title}
                                className="group rounded-3xl border border-border/70 bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                                    <item.icon className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <h2 className="text-lg font-semibold">{item.title}</h2>
                                <p className="mt-2 font-medium text-foreground">{item.value}</p>
                                <p className="mt-1 text-sm text-muted-foreground">{item.helper}</p>
                            </div>
                        ))}
                    </div> */}

                    <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
                        <div className="h-full rounded-[2rem] border border-border/70 bg-card p-5 shadow-xl shadow-secondary/5 sm:p-8">
                            <div className="mb-8">
                                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                    Send a message
                                </span>
                                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                                    We would love to hear from you
                                </h2>
                                <p className="mt-3 text-muted-foreground">
                                    Fill out the form and we will route your message to the right person.
                                </p>
                            </div>
                            <ContactForm />
                        </div>

                        <aside className="h-full">
                            <div className="h-full overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-xl shadow-secondary/5">
                                <div className="h-[360px] w-full sm:h-[420px] lg:h-full">
                                    <iframe
                                        title="Store location on Google Maps"
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3265.300018059348!2d77.41225937400569!3d8.181260401684494!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b04f1002325a481%3A0x3b76b928ba1e76b8!2sFlow%20Global!5e1!3m2!1sen!2sin!4v1780335898492!5m2!1sen!2sin"
                                        className="h-full w-full border-0"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        allowFullScreen
                                    />
                                </div>
                            </div>

                            {/* <div className="rounded-[2rem] bg-secondary p-6 text-white shadow-xl shadow-secondary/15 sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Store hours</h2>
                    <p className="text-sm text-white/65">Customer care and pickup desk</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between border-b border-white/10 pb-3">
                    <span className="text-white/70">Monday - Friday</span>
                    <span className="font-medium">9:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-3">
                    <span className="text-white/70">Saturday</span>
                    <span className="font-medium">10:00 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Sunday</span>
                    <span className="font-medium">Closed</span>
                  </div>
                </div>
              </div> */}
                        </aside>
                    </div>
                </div>
            </section>
        </>
    )
}

