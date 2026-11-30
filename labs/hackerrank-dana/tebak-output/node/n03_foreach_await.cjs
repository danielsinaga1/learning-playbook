const tunda = (ms) =>
  new Promise((r) => setTimeout(() => r(ms), ms));

async function main() {
  const selesai = [];
  [30, 10, 20].forEach(async (ms) => {
    selesai.push(await tunda(ms));
  });
  console.log('A', selesai);
  await tunda(50);
  console.log('B', selesai);
}

main();
