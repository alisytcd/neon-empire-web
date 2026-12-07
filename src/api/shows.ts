import { makeRequest } from "./httpRequestHelper"

export type Show = {
  id: number
  venue: string
  city: string
  date: string
}

export async function fetchShows(): Promise<Show[]> {
  const data = await makeRequest<Show[]>("/content/shows")
  return data
}
