import { getToken, clearToken } from "../auth/tokenStore"
import { InvalidInputError } from "../api/InvalidInputError"

export async function makeRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const accessToken = getToken()
  const requestHeaders: Headers = new Headers(options.headers)

  if (accessToken !== null) {
    //add Authorization header
    requestHeaders.set("Authorization", `Bearer ${accessToken}`)
  }

  //taking original request options and overriding the headers property
  const request = {
    ...options,
    headers: requestHeaders,
  }

  const response = await fetch(url, request)

  if (response.ok) {
    if (response.status === 204) {
      //only callers who expect nothing (makeRequest<void>) should ever hit a 204, so for them it's correc
      return undefined as T
    } else {
      const responseJson = await response.json()
      return responseJson
    }
  } else if (response.status === 401) {
    if (accessToken !== null) {
      clearToken()
      throw new Error("Session expired. Please log in again.")
    } else {
      throw new Error("Authentication failed. Please try again.")
    }
  } else if (response.status === 403) {
    throw new Error("Access Forbidden.")
  } else if (response.status === 400) {
    const responseJson = await response.json()
    throw new InvalidInputError(
      "Please fix input field(s)",
      responseJson.fields,
    )
  } else if (response.status === 404) {
    throw new Error("This item could not be found. It may have been deleted.")
  } else {
    throw new Error("Something went wrong. Please try again later.")
  }
}
