export type Show = {
  id: number
  venue: string
  city: string
  date: string
}

export async function fetchShows(): Promise<Show[]> {
  const response = await fetch("/content/shows")

  if (response.ok) {
    const data = await response.json()
    return data
  } else {
    throw new Error("Something went wrong. Please try again later.")
  }
}
