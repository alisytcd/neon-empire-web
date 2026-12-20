import { makeRequest } from "./httpRequestHelper"

export type Show = {
  id: number
  venue: string
  city: string
  date: string
  ticketLink: string | null
}
export type ShowFormFields = Omit<Show, "id">

export async function fetchShows(): Promise<Show[]> {
  const data = await makeRequest<Show[]>("/content/shows")
  return data
}

export async function createShow(showValues: ShowFormFields): Promise<Show> {
  const request = {
    venue: showValues.venue,
    city: showValues.city,
    date: showValues.date,
    ticketLink: showValues.ticketLink,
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

export async function updateShow(
  showValues: ShowFormFields,
  showId: number,
): Promise<Show> {
  const request = {
    venue: showValues.venue,
    city: showValues.city,
    date: showValues.date,
    ticketLink: showValues.ticketLink,
  }

  const requestJson = JSON.stringify(request)
  const options = {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: requestJson,
  }
  const data = await makeRequest<Show>(`/content/shows/${showId}`, options)
  return data
}

export async function deleteShow(showId: number): Promise<void> {
  const options = {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  }
  await makeRequest<void>(`/content/shows/${showId}`, options)
}
