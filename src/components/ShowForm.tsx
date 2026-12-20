import { InvalidInputError } from "../api/InvalidInputError"
import type { ShowFormFields } from "../api/shows"
import { useEffect, useRef, useState } from "react"

export type ShowFormProps = {
  onSubmitShowForm: (values: ShowFormFields) => Promise<void>
  onFormClose: () => void
  label: string
  defaultValues?: ShowFormFields
}

function ShowForm({
  onSubmitShowForm,
  onFormClose,
  label,
  defaultValues,
}: ShowFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setLoadingState] = useState(false)
  const [inputErrors, setInputErrors] = useState<Record<string, string>>({})
  //in order to be able to call the methods of HTMLDialogElement, we need aceess to its ref
  const dialogRef = useRef<HTMLDialogElement>(null)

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
      const ticketLink = formData.get("ticketLink")

      //narrowing types, as FormData.get() returns a FormDataEntryValue | null
      //which could be a string, file or null. And as the submit function expects two strings and a date, we need
      //to narrow the type manually

      //if the types aren't what we expect, present an error and return early
      if (
        typeof city !== "string" ||
        typeof venue !== "string" ||
        typeof date !== "string" ||
        typeof ticketLink !== "string"
      ) {
        setError("Unable to process input. Please try again.")
        return
      }
      const formValues: ShowFormFields = {
        city: city,
        venue: venue,
        date: date,
        ticketLink: ticketLink,
      }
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
    <dialog className="inputModal" ref={dialogRef} onClose={onFormClose}>
      <div className="modalContent">
        <div className="modalHeader">
          <h2>{label}</h2>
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
            <input
              id="city"
              name="city"
              required
              defaultValue={defaultValues?.city}
            />
            {inputErrors.city && (
              <p className="standardErrorText">{inputErrors.city}</p>
            )}
          </div>
          <div className="inputField">
            <label htmlFor="venue">Venue : </label>
            <input
              id="venue"
              name="venue"
              required
              defaultValue={defaultValues?.venue}
            />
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
              defaultValue={defaultValues?.date}
            />
            {inputErrors.date && (
              <p className="standardErrorText">{inputErrors.date}</p>
            )}
          </div>
          <div className="inputField">
            <label htmlFor="ticketLink">Tickets Link : </label>
            <input
              id="ticketLink"
              name="ticketLink"
              type="url"
              defaultValue={defaultValues?.ticketLink ?? ""}
            />
            {inputErrors.ticketLink && (
              <p className="standardErrorText">{inputErrors.ticketLink}</p>
            )}
          </div>

          <button type="submit" disabled={isLoading}>
            {label}
          </button>
          {error != null && <p className="standardErrorText">{error}</p>}
        </form>
      </div>
    </dialog>
  )
}

export default ShowForm
