const getRandomTotalCar = () => Math.floor(Math.random() * (1500 - 300 + 1)) + 300

const createCompany = (id, companyName, reputation, logo) => {
  const totalCar = getRandomTotalCar()
  const valuation = Math.round(totalCar * (2200 + reputation * 35))

  return {
    id,
    companyName,
    reputation,
    totalCar,
    valuation,
    logo,
  }
}

export const companies = [
  createCompany(1, 'Bhai Bhai Poribohon', 78, '/companies/1.jpg'),
  createCompany(2, 'Mayer Doa Poribohon', 81, '/companies/2.jpg'),
  createCompany(3, 'Pagla Ghora City Mobility Limited', 74, '/companies/3.jpg'),
  createCompany(4, 'Royal Lion Commute', 86, '/companies/4.jpg'),
  createCompany(5, 'Gorur Gari Comute Limited', 83, '/companies/5.jpg'),
  createCompany(6, 'Duronto Public Transport', 77, '/companies/6.jpg'),
  createCompany(7, 'Red Spark Transport Limited', 72, '/companies/7.jpg'),
  createCompany(8, '71 Public Transport Limited', 88, '/companies/8.jpg'),
  createCompany(9, 'The Premium Line', 69, '/companies/9.jpg'),
  createCompany(10, 'ShoDesi Public Bus Transport', 84, '/companies/10.jpg'),
  createCompany(11, 'Pink Bus Limited', 76, '/companies/11.jpg'),
  createCompany(12, 'Falcon Mass Transport Limited', 79, '/companies/12.jpg'),
  createCompany(13, 'Sapla Poribohon', 91, '/companies/13.jpg'),
  createCompany(14, 'Krisok Transport', 87, '/companies/14.jpg'),
  createCompany(15, 'Elite Poribohon', 73, '/companies/15.jpg'),
  createCompany(16, 'Sopno Poribohon', 82, '/companies/16.jpg'),
  createCompany(17, 'Probashi Poribohon', 95, '/companies/17.jpg'),
  createCompany(18, 'Dour Transport', 68, '/companies/18.jpg'),
  createCompany(19, 'Thada Transport', 90, '/companies/19.jpg'),
  createCompany(20, 'Neon Transport Limited', 80, '/companies/20.jpg'),
]

export default companies