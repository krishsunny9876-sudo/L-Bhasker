
import React, { useEffect, useState } from 'react'

export default function MessageShow({
    message = "Please Wait...",
    color = "black",
    setBack,
    show = false,
    instant = false
}) {
    const colors = {
        black: 'bg-black',
        green: 'bg-green-600',
        red: 'bg-red-600',
        purple: 'bg-purple-700'
    }

    const [showInterval, setShowInterval] = useState(false)

    useEffect(() => {
        if (!show) {
            setShowInterval(false)
            return
        }

        setShowInterval(true)

        const timer = setTimeout(() => {
            setShowInterval(false)
            setBack?.(false)
        }, 5000)

        return () => clearTimeout(timer)

    }, [show, setBack])

    return (
        <div
            className={`fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2 font-bold rounded-lg text-white transition-all duration-500
            ${(showInterval || instant) ? 'top-1' : '-top-25'}
            ${colors[color] || colors.black} max-[500px]:text-[14px]`}
        >
            {message}
        </div>
    )
}