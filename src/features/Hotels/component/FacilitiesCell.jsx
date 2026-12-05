/** Compact facility chips for the hotel list, with a "+N" overflow pill. */
export function FacilitiesCell({ hotel }) {
  if (!hotel.facilitiesList.length) {
    return <span className="text-slate-500">No facilities listed</span>
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {hotel.facilitiesPreview.map((facility) => (
        <span
          key={facility}
          className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-cyan-600"
        >
          {facility}
        </span>
      ))}
      {hotel.facilitiesCount > hotel.facilitiesPreview.length ? (
        <span className="inline-flex rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
          +{hotel.facilitiesCount - hotel.facilitiesPreview.length}
        </span>
      ) : null}
    </div>
  )
}
