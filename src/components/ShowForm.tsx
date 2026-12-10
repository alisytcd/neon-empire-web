import { InvalidInputError } from "../api/InvalidInputError"
import type { Show } from "../api/shows"
import { useEffect, useRef, useState } from "react"

export type ShowFormProps = {
  onSubmitShowForm: (values: CreateShow) => Promise<void>
  setShowFormVisibility: React.Dispatch<React.SetStateAction<boolean>>
}

export type CreateShow = Omit<Show, "id">

function ShowForm({ onSubmitShowForm, setShowFormVisibility }: ShowFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setLoadingState] = useState(false)
  const [inputErrors, setInputErrors] = useState<Record<string, string>>({})
  //in order to be able to call the methods of HTMLDialogElement, we need aceess to its ref
  const dialogRef = useRef<HTMLDialogElement>(null)

  const closeShowForm = () => {
    setShowFormVisibility(false)
  }

  const handleSubmit = async (
    submitEvent: React.SubmitEvent<HTMLFormElement>,
  ) => {
    //generally, the browser's default behavior upon form submission is to refresh the page.
    //we don't want that, so we call .preventDefault() on the event
    submitEvent.preventDefault()

    //if submit button for form has already been clicked, we wana return early
    if (isLoading) {
      return
    }

    //don't want users to be spamming the submit button once a request is made
    //going to manage it with state
    setLoadingState(true)

    try {
      //setting error as null in case user retries to submit form again
      setError(null)
      setInputErrors({})

      const formData = new FormData(submitEvent.currentTarget)
      const venue = formData.get("venue")
      const date = formData.get("date")
      const city = formData.get("city")

      //narrowing types, as FormData.get() returns a FormDataEntryValue | null
      //which could be a string, file or null. And as the submit function expects two strings and a date, we need
      //to narrow the type manually

      //if the types aren't what we expect, present an error and return early
      if (
        typeof city !== "string" ||
        typeof venue !== "string" ||
        typeof date !== "string"
      ) {
        setError("Unable to process input. Please try again.")
        return
      }
      const formValues: CreateShow = { city: city, venue: venue, date: date }
      await onSubmitShowForm(formValues)
    } catch (error) {
      //since we could have errors be "something went wrong" , or new Error("something went wrong")
      //we want to first check if it's an instance of InputError, and extract the error messages for our input error setter,
      //if not an input related error and just a regular error, we just set the error using the standard error setter
      //otherwise we default to setting the error message with a string
      if (error instanceof InvalidInputError) {
        setError(error.message)
        setInputErrors(error.fieldErrors)
      } else if (error instanceof Error) {
        setError(error.message)
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setLoadingState(false)
    }
  }

  const getTodayDateString = () => {
    const now = new Date()
    const year = String(now.getFullYear())
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const date = String(now.getDate()).padStart(2, "0")

    return `${year}-${month}-${date}`
  }

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
  }, [])

  return (
    <dialog className="inputModal" ref={dialogRef} onClose={closeShowForm}>
      <div className="modalContent">
        <div className="modalHeader">
          <h2>Add Show</h2>
          <button
            className="inputModalCloseButton"
            type="button"
            onClick={() => dialogRef.current?.close()}
          >
            X
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="inputField">
            <label htmlFor="city">City : </label>
            <input id="city" name="city" required />
            {inputErrors.city && (
              <p className="standardErrorText">{inputErrors.city}</p>
            )}
          </div>
          <div className="inputField">
            <label htmlFor="venue">Venue : </label>
            <input id="venue" name="venue" required />
            {inputErrors.venue && (
              <p className="standardErrorText">{inputErrors.venue}</p>
            )}
          </div>
          <div className="inputField">
            <label htmlFor="date">Date : </label>
            <input
              id="date"
              name="date"
              type="date"
              min={getTodayDateString()}
              required
            />
            {inputErrors.date && (
              <p className="standardErrorText">{inputErrors.date}</p>
            )}
          </div>

          <button type="submit" disabled={isLoading}>
            Add Show
          </button>
          {error != null && <p className="standardErrorText">{error}</p>}
        </form>
      </div>
    </dialog>
  )
}

export default ShowForm
