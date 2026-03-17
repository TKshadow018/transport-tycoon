export default function AddDriverWindow({ availableDriverPool, formatMoney, onHire }) {
  return (
    <>
      <h3 className="vehicle-list-title">Driver Candidates</h3>
      {availableDriverPool.length === 0 ? (
        <p className="empty-text">All drivers are already hired.</p>
      ) : (
        <div className="office-staff-grid">
          {availableDriverPool.map((driver) => (
            <article key={driver.name} className="vehicle-card staff-card">
              <img src={driver.photourl} alt={`${driver.name} portrait`} className="staff-avatar" />
              <div className="staff-card-content">
                <strong>{driver.name}</strong>
                <span>Age: {driver.age}</span>
                <span>Skill: {driver.skill}</span>
                <span>Honesty: {driver.honesty}</span>
                <span>Salary: {formatMoney(driver.salaryDemand)}</span>
                <button type="button" className="primary-btn" onClick={() => onHire('driver', driver.name)}>
                  Hire Driver
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
