export default function BuyFuelWindow({ renderFuelTradingContent }) {
  return (
    <>
      <h3 className="vehicle-list-title">Buy Fuel</h3>
      {renderFuelTradingContent('office-fuel')}
    </>
  )
}
