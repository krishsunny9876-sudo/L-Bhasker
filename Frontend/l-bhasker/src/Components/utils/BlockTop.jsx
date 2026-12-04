import React from 'react'

export default function BlockTop({ enable = false }) {
    if (enable) {
        return (
            <div
                className='fixed z-40 top-0 left-0 w-full h-full bg-black/70'
            >
            </div>
        )
    } else {
        return (
            <>
            </>
        )
    }
}
