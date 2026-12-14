import { forwardRef, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

const PasswordInput = forwardRef(function PasswordInput(
  { className = "", ...props },
  ref,
) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <input
        ref={ref}
        type={show ? "text" : "password"}
        className={`input pr-10 ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
})

export default PasswordInput
