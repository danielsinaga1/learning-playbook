const body = '{"txId": 9007199254740993, "amount": 0.1}';
const data = JSON.parse(body);
console.log(data.txId, data.amount + 0.2);
console.log(Number.isSafeInteger(9007199254740993));
