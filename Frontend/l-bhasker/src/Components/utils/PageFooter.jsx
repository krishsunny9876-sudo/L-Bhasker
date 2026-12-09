import { useState } from "react"
import Buttons from "./Buttons"
import { useEffect } from "react"

export default function PageFooter({ increasePage, decreasePage, pageNo, totalPage, setSpecificPage }) {

    const [pages, setPages] = useState([])

    useEffect(() => {
        let newArr = []
        for (let i = 1; i <= totalPage; i++) {
            newArr.push(i)
        }
        setPages(newArr)
    }, [totalPage])

    return (
        <>
            <div className="pages flex justify-around items-center">
                <Buttons texts={"<"} methods={decreasePage} />
                {
                    pages.map((num) => {
                        if (num === totalPage || num === 1 || (num >= (pageNo - 2) && num <= (pageNo + 2))) {
                            if (num === (pageNo + 2) && num !== totalPage && num !== (totalPage - 1)) {
                                return (
                                    <h2 key={num} className={`cursor-pointer ${num === pageNo ? 'text-blue-700 font-bold' : 'text-gray-700'}`} onClick={() => { setSpecificPage(num) }}>{num} <span className="ml-3 tracking-[5px]">....</span></h2>
                                )
                            } else if (num === (pageNo - 2) && num !== 1 && num !== 2) {
                                return (
                                    <h2 key={num} className={`cursor-pointer ${num === pageNo ? 'text-blue-700 font-bold' : 'text-gray-700'}`} onClick={() => { setSpecificPage(num) }}><span className="ml-3 tracking-[5px]">.... </span>{num}</h2>
                                )
                            } else {
                                return (
                                    <h2 key={num} className={`cursor-pointer ${num === pageNo ? 'text-blue-700 font-bold' : 'text-gray-700'}`} onClick={() => { setSpecificPage(num) }}>{num}</h2>
                                )
                            }
                        }
                    })
                }
                <Buttons texts={">"} methods={increasePage} />
            </div>
        </>
    )
}
