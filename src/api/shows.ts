import { makeRequest } from "./httpRequestHelper"
import type { CreateShow } from "../components/ShowForm"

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

export async function createShow(showValues: CreateShow): Promise<Show> {
  const request = {
    venue: showValues.venue,
    city: showValues.city,
    date: showValues.date,
  }

  const requestJson = JSON.stringify(request)
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: requestJson,
  }
  const data = await makeRequest<Show>("/content/shows", options)
  return data
}
