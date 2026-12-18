import Image from "next/image";
import Link from "next/link";
import styles from "./navbar.module.css";

export default function Navbar() {
    return (
        <nav className = {styles.nav}>
        <Link href= "/">
            <Image width={1344} height={756} style={{ width: 150, height: "auto", transform: "translateY(-20px)" }}
            src="/youtube-logo.png" alt="Youtube Logo"/>       
        </Link>
        </nav>
    )
}