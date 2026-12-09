import { useEffect, useState } from "react"
import { fetchShows, createShow } from "../api/shows"
import type { Show } from "../api/shows"
import { getToken, subscribe } from "../auth/tokenStore"
import type { Listener } from "../auth/tokenStore"
import ShowForm from "./ShowForm"
import type { CreateShow } from "./ShowForm"
function Shows() {
  const [shows, setShows] = useState<Show[]>([])
  const [error, setError] = useState<string | null>(null)
  const [showFormVisibile, setShowFormVisibility] = useState(false)
  const [isLoggedIn, setLoggedIn] = useState(getToken() !== null)

  const listener: Listener = (token) => {
    setLoggedIn(token !== null)
  }

  useEffect(() => {
    const subscription = subscribe(listener)
    //returns subscription function back to unsubscribe
    return subscription
  }, [])

  const onSubmitShowForm = async (values: CreateShow) => {
    await createShow(values)
    setShowFormVisibility(false)
    getShows()
  }

  const formatShowDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
  }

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

  useEffect(() => {
    getShows()
  }, [])

  const displayCreateForm = () => {
    setShowFormVisibility(true)
  }

  return (
    <>
      {showFormVisibile && (
        <ShowForm
          onSubmitShowForm={onSubmitShowForm}
          setShowFormVisibility={setShowFormVisibility}
        />
      )}
      <div className="shows">
        <h2 className="showsHeading">Upcoming Shows</h2>

        {error ? (
          <p>{error}</p>
        ) : (
          <div className="showsList">
            {isLoggedIn && (
              <button onClick={displayCreateForm}>Add New Show</button>
            )}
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
    </>
  )
}

export default Shows
