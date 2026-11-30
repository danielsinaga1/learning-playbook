const ok = Promise.resolve('saldo');
const gagal = Promise.reject(new Error('timeout'));

Promise.all([ok, gagal])
  .then((v) => console.log('all', v))
  .catch((e) => console.log('all gagal:', e.message));

Promise.allSettled([ok, gagal]).then((hasil) =>
  console.log(hasil.map((h) => h.status).join(',')));
