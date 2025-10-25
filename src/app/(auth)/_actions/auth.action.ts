"use server"

import { auth } from "@/lib/auth"
import { email } from 'zod';

export async function signIn(email: string, password: string){
    const result = await auth.api.signInEmail({ body: { email, password } });
}