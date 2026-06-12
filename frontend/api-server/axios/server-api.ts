import axios from "axios";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getServerApi() {
  const session = await getServerSession(authOptions);

  const instance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
  });

  if (session?.accessToken) {
    instance.defaults.headers.common.Authorization = `Bearer ${session.accessToken}`;
  }

  return instance;
}
