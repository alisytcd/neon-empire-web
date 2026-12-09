import { makeRequest } from "./httpRequestHelper"

export interface LoginResponse {
  accessToken: string
  tokenType: string
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const request = {
    email: email,
    password: password,
  }
  const requestJson = JSON.stringify(request)

  const responseData = await makeRequest<LoginResponse>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: requestJson,
  })
  return responseData
}
