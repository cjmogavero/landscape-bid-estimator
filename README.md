# Landscape Bid Estimator

**[Open the calculator](https://cjmogavero.github.io/landscape-bid-estimator/)** · Runs in your browser with no sign-in or installation.

A lower price per tree can turn into a higher bill once the truck arrives. Compare two nursery quotes, see where the cheaper supplier changes, and calculate a bid that covers your other costs and target profit margin.

## Try the sample job

The example uses fictional quotes. Nursery A charges $42 per tree plus $180 for delivery. Nursery B charges $48 with delivery included. Change just the quantity to see the decision flip.

| Trees | A delivered | B delivered | Lower cost |
| ---: | ---: | ---: | --- |
| 20 | $1,020 | $960 | B by $60 |
| 30 | $1,440 | $1,440 | Tie |
| 40 | $1,860 | $1,920 | A by $60 |

## How pricing works

Add labor, overhead, and other job costs to the lower delivered quote. Divide that total by one minus the target margin expressed as a decimal. The calculator rounds the bid up to a whole cent.

For 20 trees, $960 in materials plus $240 in other costs gives a $1,200 job cost. A 20% margin requires a **$1,500 bid**. Adding 20% to cost would produce $1,440 and a margin of only 16.7%.

## Scope and implementation

- Assumes equivalent trees, a fixed fee per delivery, and constant unit prices. Verify supplier terms and enter taxes or additional charges yourself.
- Enter zero for included delivery. Clearing a required field hides the estimate until the input is valid.
- Download [index.html](./index.html) and open it locally to work offline. The HTML, CSS, and JavaScript are self-contained. Inputs stay in the browser.

I defined the pricing inputs and the missing-cost checks. I used AI assistance to build the calculator and check the arithmetic. The calculations run locally without an AI service.

## Automated tests

Run `node --test estimate.test.cjs` with Node.js 20 or later from the repository folder. No packages are required. [Six tests](./estimate.test.cjs) exercise the actual calculator script, including whole and fractional break-even quantities, identical prices, reversed suppliers, cent rounding across 42 cost and margin combinations, and recovery after an invalid input.

