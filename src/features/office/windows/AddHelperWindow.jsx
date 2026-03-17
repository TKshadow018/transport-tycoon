export default function AddHelperWindow({ availableHelperPool, formatMoney, onHire }) {
  return (
    <>
      <h3 className="vehicle-list-title">Helper Candidates</h3>
      {availableHelperPool.length === 0 ? (
        <p className="empty-text">All helpers are already hired.</p>
      ) : (
        <div className="office-staff-grid">
          {availableHelperPool.map((helper) => (
            <article key={helper.name} className="vehicle-card staff-card">
              <img src={helper.photourl} alt={`${helper.name} portrait`} className="staff-avatar" />
              <div className="staff-card-content">
                <strong>{helper.name}</strong>
                <span>Age: {helper.age}</span>
                <span>Skill: {helper.skill}</span>
                <span>Honesty: {helper.honesty}</span>
                <span>Salary: {formatMoney(helper.salaryDemand)}</span>
                <button type="button" className="primary-btn" onClick={() => onHire('helper', helper.name)}>
                  Hire Helper
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
