export const START = Date.parse('2026-12-26T18:00:00+07:00')
/** Giờ kết thúc giả định: brief không nêu, sửa ở đây nếu tiệc dài/ngắn hơn. */
export const END = Date.parse('2026-12-26T23:00:00+07:00')

const PLACE = 'Già Làng, Đường Ngô Quyền nối dài, Khu phố 3, Phường Phú Tân, Bến Tre, Việt Nam'
// Ghim "Quán Gia Hân" (799C+3FJ, Phú Tân): tìm theo địa chỉ chữ thì Google Maps ra sai chỗ.
export const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=10.2679701,106.3707923'
export const CALENDAR_URL =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  `&text=${encodeURIComponent('Sinh nhật Linh Linh')}` +
  '&dates=20261226T110000Z/20261226T160000Z' +
  `&location=${encodeURIComponent(PLACE)}`
