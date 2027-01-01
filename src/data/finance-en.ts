import type { Curriculum } from '../types';
import { finance, lesson, quiz } from './finance';

const banking = 'Balance sheets, money and banking';
const markets = 'Markets and international finance';
const government = 'Public finance';

// Translations share the original progress keys, question order and answer positions.
export const financeEn: Curriculum = {
  ...finance,
  language: 'en',
  title: 'Basics of Finance (Dasar Keuangan)', short: 'Basics of Finance',
  description: 'Follow money from a shop’s balance sheet to the national budget. Read all 86 pages in English and Indonesian, then test your understanding with examples and quizzes.',
  tracks: [banking, markets, government].map((title, i) => ({ title, practiceTitle: finance.tracks![i].title })),
  intro: [{ type: 'p', text: 'Each lesson includes a summary, an illustrative example in Indonesian rupiah, practice questions and the full reading from **Basics of Finance** (Corvinus University of Budapest, 2018). Market practices, regulations and taxes reflect the book’s 2018 context. Check names, symbols and citations against the original PDF.' }],
  modules: [
    lesson('neraca', banking, 'Reading a balance sheet and recording transactions',
      'Follow a purchase on credit to distinguish assets, liabilities and equity.',
      'A **balance sheet** shows financial position on a particular date. Assets are resources the business controls. After deducting liabilities, the residual belongs to the owner and is called equity. Every transaction must preserve the equation **assets = liabilities + equity**. Follow the changes in a shop’s balance sheet below. All amounts are in millions of rupiah.',
      ['Event', 'Assets', 'Liabilities', 'Equity'], [
        ['Owner contributes 10', 'Cash 10', '0', '10'],
        ['Buy inventory worth 4 on credit', 'Cash 10 + inventory 4', '4', '10'],
        ['Pay supplier 3', 'Cash 7 + inventory 4', '1', '10'],
      ],
      'The shop sells all its inventory for Rp5 million in cash. Cash rises to Rp12 million and no inventory remains. The Rp1 million profit raises equity to Rp11 million. The balance sheet still balances because 12 = 1 + 11.',
      [
        quiz('01', 'What increases when inventory is purchased on credit?', ['Cash and operating profit', 'Inventory and payables', 'Payables and operating profit', 'Cash and owner’s equity'], 1, 'The goods have arrived and the supplier is still owed payment. No sale has taken place.'),
        quiz('02', 'After the sale, the shop repays its remaining debt. How much equity does it have?', ['Rp10 million', 'Rp12 million', 'Rp11 million', 'Rp9 million'], 2, 'Cash and liabilities both fall by Rp1 million. Net assets remain Rp11 million.', 'The shop has Rp12 million in cash and Rp1 million in debt, with no other assets or liabilities.'),
      ], 'en'),
    lesson('uang', banking, 'From coins to bank deposits',
      'Trace how lending creates a deposit and repayment reduces it.',
      'Money serves as a medium of exchange, a unit of account and a store of value. In a **fiat money** system, holders have no right to exchange their money for gold at a fixed rate. To understand modern money, ask who issues it and who holds the claim.',
      ['Form of money', 'Issuer', 'Example holder'], [
        ['Banknote', 'Central bank', 'Customer at a shop'],
        ['Checking account balance', 'Commercial bank', 'Shop owner'],
        ['Reserve balance', 'Central bank', 'Bank settling an interbank transfer'],
      ],
      'A bank credits the shop’s account with Rp20 million when it makes a loan. The bank’s loan asset and its deposit liability each rise by Rp20 million. If the shop pays a supplier at another bank, the banks must settle the transfer. Liquidity and capital needs constrain lending.',
      [
        quiz('03', 'How does the bank classify the shop’s checking account balance?', ['Liability', 'Revenue', 'Capital', 'Inventory'], 0, 'The bank owes the customer the funds and must honor payment instructions against that balance.'),
        quiz('04', 'The shop repays Rp3 million of principal from the account. With no other transactions, what balance remains?', ['Rp23 million', 'Rp3 million', 'Rp20 million', 'Rp17 million'], 3, 'The checking account balance and the outstanding principal both fall from Rp20 million to Rp17 million.', 'The account holds Rp20 million after the bank disburses the loan.'),
      ], 'en'),
    lesson('operasi', banking, 'How banks raise funds and lend',
      'Calculate the difference between interest on loans and the cost of funds.',
      'From the bank’s perspective, **passive operations** raise funds and **active operations** extend credit. Pay attention to who pays interest and when the funds must become available again.',
      ['Product', 'Bank’s position', 'Interest flow'], [
        ['Customer time deposit', 'Owes the depositor', 'Pays interest'],
        ['Interbank borrowing', 'Owes another bank', 'Pays interest'],
        ['Business loan', 'Holds a claim on the business', 'Receives interest'],
      ],
      'For a full year, the bank earns 9% on a Rp100 million loan and pays 4% on a Rp100 million deposit. Net interest income is Rp9 million − Rp4 million = Rp5 million. Staff expenses and credit losses still need to be considered when calculating profit.',
      [
        quiz('05', 'Which is an active banking operation?', ['Accepting a time deposit', 'Borrowing from another bank', 'Making a business loan', 'Taking checking deposits'], 2, 'A business loan creates an asset for the bank, a claim on the borrower.'),
        quiz('06', 'If the deposit rate is 6% for the whole year, what is net interest income?', ['Rp5 million', 'Rp3 million', 'Rp6 million', 'Rp9 million'], 1, 'Rp9 million of interest revenue less Rp6 million of interest expense leaves Rp3 million.', 'The bank makes a Rp100 million loan at 9% per year and takes a Rp100 million time deposit.'),
      ], 'en'),
    lesson('risiko', banking, 'Banking risks and supervision',
      'Distinguish cash shortages, credit losses and changes in interest income.',
      'Banks may fund long-term loans with deposits that customers can withdraw sooner. This maturity mismatch creates a need for liquid assets. Capital absorbs losses. Banking supervisors assess these two capabilities separately.',
      ['Risk', 'Example', 'How to reduce risk'], [
        ['Credit', 'A borrower defaults', 'Assess repayment capacity'],
        ['Liquidity', 'Many simultaneous withdrawals', 'Hold assets that are easy to sell'],
        ['Interest rate', 'Funding costs rise first', 'Align repricing dates'],
        ['Operational', 'A transfer is processed twice', 'Reconcile transactions'],
      ],
      'A Rp200 million floating-rate deposit funds a fixed-rate loan. An increase of 100 basis points equals one percentage point. Over a full year, the extra cost is 1% × Rp200 million = Rp2 million.',
      [
        quiz('07', 'A bank’s assets exceed its liabilities, but it lacks cash for today’s withdrawals. Which risk has materialized?', ['Credit', 'Foreign exchange', 'Operational', 'Liquidity'], 3, 'Claims due next year may be difficult to convert into cash today.'),
        quiz('08', 'If the increase is only 50 basis points for a full year, what is the extra cost?', ['Rp1 million', 'Rp2 million', 'Rp10 million', 'Rp100,000'], 0, '50 basis points equals 0.5 percentage points. Multiply 0.005 by Rp200 million.', 'The rate on a Rp200 million floating-rate deposit increases. Its balance stays constant for the year.'),
      ], 'en'),
    lesson('pasar', markets, 'Bonds, stocks and derivatives',
      'Compare investors’ rights and distinguish a bond’s coupon from its yield.',
      'Issuers offer new securities on the primary market. Investors trade existing securities on the secondary market. On an exchange, orders can match when a buyer is willing to pay at least the seller’s asking price.',
      ['Instrument', 'Right or obligation', 'What to check'], [
        ['Bond', 'Claim to contractual payments', 'A credit rating assesses default risk without guaranteeing repayment'],
        ['Common stock', 'Partial ownership of a company', 'Dividends depend on decisions about distributing earnings'],
        ['Forward', 'Obligation to trade later at an agreed price', 'Value changes with the price of the underlying asset'],
        ['Call option', 'Right to buy at the strike price', 'The buyer pays a premium for this right'],
      ],
      'A bond with a face value of Rp1 million pays an 8% coupon, or Rp80,000 per year. At a purchase price of Rp960,000, the current yield is 80,000 ÷ 960,000 ≈ 8.33%. This calculation excludes any gain or loss upon redemption.',
      [
        quiz('09', 'If the price rises to Rp1.25 million and the coupon stays the same, what is the current yield?', ['8%', '6.4%', '10%', '8.33%'], 1, 'Rp80,000 divided by Rp1,250,000 is 0.064. A higher price reduces the current yield.', 'A bond with a face value of Rp1 million pays an annual coupon of 8%.'),
        quiz('10', 'Which instrument lets its buyer choose whether to purchase the underlying asset?', ['Forward', 'Bond', 'Call option', 'Common stock'], 2, 'A call holder may let the option expire without exercising it. The premium remains a cost.'),
      ], 'en'),
    lesson('bop', markets, 'Recording the balance of payments',
      'Separate the value of a cross-border trade from its method of payment.',
      'The **balance of payments (BoP)** records transactions between residents of an economy and non-residents over a period. Residency follows the center of economic activity. For each transaction, identify what changed hands and what was received in return.',
      ['Account', 'Contents', 'Example'], [
        ['Current', 'Goods, services, primary and secondary income', 'Exports of software services'],
        ['Capital', 'Capital transfers and non-produced non-financial assets', 'Debt forgiveness by mutual agreement'],
        ['Financial', 'Changes in external financial assets and liabilities', 'An increase in a foreign bank balance'],
      ],
      'The shop exports USD 1,000 of goods and receives payment in an overseas account. The export is a credit of USD 1,000. The increase in foreign deposits is a debit of USD 1,000. Both entries describe one sale.',
      [
        quiz('11', 'If the buyer pays next month, what offsets the export entry when ownership changes?', ['An import of merchandise', 'Interest income on a loan', 'A capital transfer abroad', 'A rise in trade receivables'], 3, 'The exporter holds a claim on the non-resident buyer until the invoice is paid.'),
        quiz('12', 'Goods exports are USD 1,000 and goods imports are USD 650. What is the goods trade balance?', ['USD 350 surplus', 'USD 350 deficit', 'USD 1,650 surplus', 'Balanced (USD 0)'], 0, 'Exports less imports equal USD 350. The current account also includes services and income.'),
      ], 'en'),
    lesson('kurs', markets, 'Reading foreign exchange rates',
      'Calculate how a change in the exchange rate affects an import bill.',
      'When the exchange rate is expressed in rupiah per US dollar, a higher quote means it takes more rupiah to buy one dollar. The rupiah has **depreciated**. Importers buying dollars add to dollar demand. Exporters exchanging dollar receipts add to supply.',
      ['Exchange rate regime', 'How it works'], [
        ['Floating', 'Market supply and demand move the exchange rate.'],
        ['Fixed', 'The authorities defend a target, for example by trading foreign reserves.'],
        ['Managed float', 'The market sets the rate and the authorities may intervene.'],
      ],
      'A USD 500 invoice costs Rp7.5 million at Rp15,000 per dollar. At Rp16,000 the cost rises to Rp8 million. If the shop has locked in Rp15,200 through a forward, it pays Rp7.6 million under the contract even when the market rate changes.',
      [
        quiz('13', 'The exchange rate falls from Rp16,000 to Rp15,500 per dollar. What happens to the rupiah?', ['Depreciation', 'Appreciation', 'No change', 'It loses half its value'], 1, 'It now takes fewer rupiah to buy a dollar.'),
        quiz('14', 'If the market rate at maturity is Rp15,000, how does the forward cost compare with the market?', ['Rp100,000 less', 'No difference', 'Rp100,000 more', 'Rp200,000 more'], 2, 'Multiply the difference of Rp200 by USD 500. The contract provides cost certainty even when the market turns out to be cheaper.', 'The shop agrees to buy USD 500 through a forward at Rp15,200 per dollar.'),
      ], 'en'),
    lesson('pajak', government, 'Government functions and taxation',
      'Identify the purposes of public spending and calculate tax under progressive brackets.',
      'Governments allocate resources to public services, influence income distribution through taxes and transfers, and help stabilize economic activity. When assessing taxes, distinguish the benefit principle from the ability-to-pay principle.',
      ['Concept', 'Question it answers'], [
        ['Tax base', 'What amount is subject to tax?'],
        ['Marginal rate', 'What rate applies to one extra rupiah in this bracket?'],
        ['Average rate', 'What is total tax divided by the entire tax base?'],
      ],
      'In a fictional system, the first Rp50 million is taxed at 5% and the rest at 10%. On a base of Rp80 million, tax is Rp2.5 million + Rp3 million = Rp5.5 million. The average rate is 6.875% and the marginal rate is 10%. These figures are for practice only.',
      [
        quiz('15', 'If the tax base increases from Rp80 million to Rp90 million, how much additional tax is due?', ['Rp1 million', 'Rp500,000', 'Rp9 million', 'Rp6.5 million'], 0, 'The entire extra Rp10 million falls in the 10% bracket. Total tax becomes Rp6.5 million.', 'In this exercise the first Rp50 million is taxed at 5% and the rest at 10%.'),
        quiz('16', 'Which policy most directly aims to redistribute income?', ['Issuing government bonds', 'Setting stock exchange trading hours', 'Printing banknotes for banks', 'Paying cash to low-income families'], 3, 'Targeted transfers increase the disposable income of recipient households.'),
      ], 'en'),
  ],
};
