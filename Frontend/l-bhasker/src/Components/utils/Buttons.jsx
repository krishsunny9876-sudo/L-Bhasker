export default function Buttons({
    texts = 'Button',
    methods,
    color
}) {
    const colors = {
        cyan: 'bg-cyan-700',
        red: 'bg-red-600',
        green: 'bg-green-600',
        purple: 'bg-purple-700',
        yellow: 'bg-yellow-500'
    }
    return (
        <h2
            className={`border-2 border-black ${colors[color] || colors.cyan} font-bold text-white p-1 text-center px-1.5
      rounded-[5px] cursor-pointer`}
            onClick={() => methods?.()}
        >
            {texts}
        </h2>
    )
}