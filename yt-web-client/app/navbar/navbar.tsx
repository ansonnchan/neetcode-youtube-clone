'use client';

import Image from "next/image";
import Link from "next/link";
import styles from "./navbar.module.css";
import SignIn from "./sign-in";

import { onAuthStateChangedListener } from "../firebase/firebase";
import { useEffect, useState } from "react";
import { User } from "firebase/auth/web-extension";
import Upload from "./upload";


export default function Navbar() {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChangedListener((user) => {
            setUser(user);
        });

        return () => unsubscribe(); // clean up the listener when the component unmounts
    });

    return (
        <nav className = {styles.nav}>
        <Link href= "/">
            <Image
                width={1344}
                height={756}
                style={{ width: 150, height: "auto" }}
                src="/youtube-logo.png"
                alt="Youtube Logo"
                loading="eager"
            />
        </Link>
        {
            user && <Upload />
        }
        <SignIn user={user}/>
        </nav>
    )
}