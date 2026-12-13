import { useEffect, useState } from "react"
import { fetchShows, createShow, updateShow } from "../api/shows"
import type { Show } from "../api/shows"
import { getToken, subscribe } from "../auth/tokenStore"
import type { Listener } from "../auth/tokenStore"
import ShowForm from "./ShowForm"
import type { ShowFormFields } from "../api/shows"

type ShowFormState =
  | { formAction: "create" }
  | { formAction: "closed" }
  | { formAction: "editing"; show: Show }

function Shows() {
  const [shows, setShows] = useState<Show[]>([])
  const [error, setError] = useState<string | null>(null)

  const [showFormState, setShowFormState] = useState<ShowFormState>({
    formAction: "closed",
  })

  const [isLoggedIn, setLoggedIn] = useState(getToken() !== null)

  const listener: Listener = (token) => {
    setLoggedIn(token !== null)
  }

  useEffect(() => {
    const subscription = subscribe(listener)
    //returns subscription function back to unsubscribe
    return subscription
  }, [])

  const onSubmitShowForm = async (values: ShowFormFields) => {
    if (showFormState.formAction === "editing") {
      await updateShow(values, showFormState.show.id)
    } else {
      await createShow(values)
    }
    setShowFormState({ formAction: "closed" })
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

  const onFormClose = () => {
    setShowFormState({ formAction: "closed" })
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
    setShowFormState({ formAction: "create" })
  }

  const displayEditForm = (show: Show) => {
    setShowFormState({ formAction: "editing", show: show })
  }

  return (
    <>
      {showFormState.formAction !== "closed" && (
        <ShowForm
          onSubmitShowForm={onSubmitShowForm}
          onFormClose={onFormClose}
          label={
            showFormState.formAction === "create" ? "Add Show" : "Update Show"
          }
          defaultValues={
            showFormState.formAction === "editing"
              ? showFormState.show
              : undefined
          }
        />
      )}
      <div className="shows">
        <h2 className="showsHeading">Upcoming Shows</h2>

        {error ? (
          <p>{error}</p>
        ) : (
          <div className="showsList">
            {isLoggedIn && (
              <button className="adminButton" onClick={displayCreateForm}>
                Add New Show
              </button>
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
                  {isLoggedIn && (
                    <button
                      className="adminButton"
                      onClick={() => {
                        displayEditForm(show)
                      }}
                    >
                      Edit
                    </button>
                  )}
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
