import { useEffect, useState } from "react"
import { fetchShows } from "../api/shows"
import type { Show } from "../api/shows"

function Shows() {
  const [shows, setShows] = useState<Show[]>([])
  const [error, setError] = useState<string | null>(null)
  const formatShowDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
  }

  useEffect(() => {
    async function getShows() {
      try {
        const data = await fetchShows()
        setShows(data)
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message)
        } else {
          setError("An unexpected error occurred.")
        }
      }
    }

    getShows()
  }, [])

  return (
    <div className="shows">
      <h2 className="showsHeading">Upcoming Shows</h2>

      {error ? (
        <p>{error}</p>
      ) : (
        <div className="showsList">
          {shows.map((show) => {
            return (
              <div className="show" key={show.id}>
                <p className="showVenue"> {show.venue} </p>
                <p className="showCity"> {show.city} </p>
                <p className="showDate"> {formatShowDate(show.date)}</p>
                <a className="showTicketLink" href="#">
                  Get Tickets ↗{" "}
                </a>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Shows
