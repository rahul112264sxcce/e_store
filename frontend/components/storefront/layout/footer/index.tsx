import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-secondary text-white py-4 mt-auto">

      <div className="mx-auto max-w-6xl text-center ">
        <div className="grid md:grid-cols-4 grid-cols-1 gap-10 px-5 ">
          <div>
            <Image
              src="/logo.png"
              alt="Logo"
              width={50}
              height={50}
            />
            <p className="mt-2 text-sm text-start text-white">
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Harum commodi enim quasi eos laborum!
            </p>
          </div>
          <div>
            <h2 className="font-semibold mb-2 text-start text-primary">Quick Links</h2>
            <ul className="space-y-1 text-sm text-start text-muted-foreground">
              <li>
                <a href="#" className="text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="#" className="text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-white">
                  Shop
                </a>
              </li>
              <li>
                <a href="#" className="text-white">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-semibold mb-2 text-start text-primary">Contact Us</h2>
            <p className="text-sm text-start text-white">
              5CJ7+GHX Christo Tower, 3A/1, junction, Weavers Colony, Nagercoil, Tamil Nadu 629001
              <br />
              Email: <Link href={"mailto:info@ecommerce.com"} >info@ecommerce.com</Link>
            </p>
          </div>
          <div>
            <h2 className="font-semibold mb-2 text-start text-primary">Follow Us</h2>
            <ul className="space-y-1 text-sm text-start text-muted-foreground flex gap-2">
              <li>
                <Link href="https://www.facebook.com/" className="text-white" target="_blank">
                  <Image
                    src={"/social-icons/facebook.svg"}
                    height={30}
                    width={30}
                    alt="insta"
                  />
                </Link>
              </li>
              <li>
                <Link href="https://www.instagram.com/" className="text-white" target="_blank">
                  <Image
                    src={"/social-icons/instagram.svg"}
                    height={30}
                    width={30}
                    alt="insta"
                  />
                </Link>
              </li>
              <li>
                <Link href="https://www.linkedin.com/" className="text-white" target="_blank">
                  <Image
                    src={"/social-icons/linkedin.svg"}
                    height={30}
                    width={30}
                    alt="insta"
                  />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <hr className="my-8 border-t border-gray-300" />
      <div className="mx-auto max-w-6xl px-5 ">
        <div className="grid grid-cols-2  gap-4 flex-col ">
          <div className=" ">
            <p>&copy; {new Date().getFullYear()} All rights reserved.</p>
          </div>
          <div className=" text-end ">
            <p>
              Developed by{" "}
              <Link
                href="https://flow.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-shadow-white underline "
              >
                Flow 
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}