import { useEffect, useState } from "react"
import { fetchShows, createShow, updateShow, deleteShow } from "../api/shows"
import type { Show } from "../api/shows"
import { getToken, subscribe } from "../auth/tokenStore"
import type { Listener } from "../auth/tokenStore"
import ShowForm from "./ShowForm"
import ConfirmationModal from "./ConfirmationModal"
import type { ShowFormFields } from "../api/shows"

type ModalState =
  | { modalAction: "create" }
  | { modalAction: "closed" }
  | { modalAction: "editing"; show: Show }
  | { modalAction: "deleting"; show: Show }

function Shows() {
  const [shows, setShows] = useState<Show[]>([])
  const [error, setError] = useState<string | null>(null)

  const [modalState, setModalState] = useState<ModalState>({
    modalAction: "closed",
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
    if (modalState.modalAction === "editing") {
      await updateShow(values, modalState.show.id)
    } else {
      await createShow(values)
    }
    setModalState({ modalAction: "closed" })
    getShows()
  }

  const handleDeleteShow = async (id: number) => {
    await deleteShow(id)
    setModalState({ modalAction: "closed" })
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
    setModalState({ modalAction: "closed" })
  }
  const onCloseModal = () => {
    setModalState({ modalAction: "closed" })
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
    setModalState({ modalAction: "create" })
  }

  const displayEditForm = (show: Show) => {
    setModalState({ modalAction: "editing", show: show })
  }

  const displayConfirmationModal = (show: Show) => {
    setModalState({ modalAction: "deleting", show: show })
  }

  return (
    <>
      {modalState.modalAction !== "closed" &&
        modalState.modalAction !== "deleting" && (
          <ShowForm
            onSubmitShowForm={onSubmitShowForm}
            onFormClose={onFormClose}
            label={
              modalState.modalAction === "create" ? "Add Show" : "Update Show"
            }
            defaultValues={
              modalState.modalAction === "editing" ? modalState.show : undefined
            }
          />
        )}
      {modalState.modalAction !== "closed" &&
        modalState.modalAction == "deleting" && (
          <ConfirmationModal
            onConfirm={() => {
              return handleDeleteShow(modalState.show.id)
            }}
            onCloseModal={onCloseModal}
            label="Delete Show"
            message={
              "Are you sure you want to delete this show?\nVenue: " +
              modalState.show.venue +
              ". \nCity: " +
              modalState.show.city +
              ". \n Date: " +
              formatShowDate(modalState.show.date)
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
              <button
                className="adminButton addShowButton"
                onClick={displayCreateForm}
              >
                Add New Show
              </button>
            )}
            {shows.map((show) => {
              return (
                <div className="show" key={show.id}>
                  <p className="showVenue"> {show.venue} </p>
                  <p className="showCity"> {show.city} </p>
                  <p className="showDate"> {formatShowDate(show.date)}</p>
                  {show.ticketLink ? (
                    <a
                      className="showTicketLink"
                      target="_blank"
                      href={show.ticketLink}
                    >
                      Get Tickets ↗{" "}
                    </a>
                  ) : (
                    <p className="showTicketLinkTBA">Tickets TBA</p>
                  )}

                  {isLoggedIn && (
                    <button
                      className="adminButton editButton"
                      onClick={() => {
                        displayEditForm(show)
                      }}
                    >
                      Edit
                    </button>
                  )}
                  {isLoggedIn && (
                    <button
                      className="adminButton deleteButton"
                      onClick={() => {
                        displayConfirmationModal(show)
                      }}
                    >
                      Delete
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
