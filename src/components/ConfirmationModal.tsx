import { useEffect, useRef, useState } from "react"

export type ModalProps = {
  onConfirm: () => Promise<void>
  onCloseModal: () => void
  label: string
  message?: string
}

function ConfirmationModal({
  onConfirm,
  onCloseModal,
  label,
  message,
}: ModalProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setLoadingState] = useState(false)

  //in order to be able to call the methods of HTMLDialogElement, we need aceess to its ref
  const dialogRef = useRef<HTMLDialogElement>(null)

  const handleConfirm = async (
    confirmHandler: React.MouseEvent<HTMLButtonElement>,
  ) => {
    //generally, the browser's default behavior upon form submission is to refresh the page.
    //we don't want that, so we call .preventDefault() on the event
    confirmHandler.preventDefault()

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

      await onConfirm()
    } catch (error) {
      //since we could have errors be "something went wrong" , or new Error("something went wrong")
      //if just a regular error, we just set the error using the standard error setter
      //otherwise we default to setting the error message with a string
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setLoadingState(false)
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
  }, [])

  return (
    <dialog className="inputModal" ref={dialogRef} onClose={onCloseModal}>
      <div className="modalContent">
        <div className="modalHeader">
          <h2>{label}</h2>
        </div>
        <button
          className="inputModalCloseButton"
          type="button"
          onClick={() => dialogRef.current?.close()}
        >
          X
        </button>
        <p className="confirmationMessage">{message}</p>
        <div className="confirmationButtons">
          <button onClick={handleConfirm} disabled={isLoading}>
            Confirm
          </button>
          <button onClick={onCloseModal}>Cancel</button>
        </div>
        {error && <p className="standardErrorText">{error}</p>}
      </div>
    </dialog>
  )
}

export default ConfirmationModal
