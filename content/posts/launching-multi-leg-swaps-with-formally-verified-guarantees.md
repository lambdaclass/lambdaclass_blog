+++
title = "Launching Multi-Leg Swaps with Formally Verified Guarantees"
date = 2026-12-15
path = "launching-multi-leg-swaps-with-formally-verified-guarantees"
slug = "launching-multi-leg-swaps-with-formally-verified-guarantees"
description = "How the LambdaClass PropAMM Router splits orders across venues, handles failed legs with Uniswap V3 fallback, and formally verifies custody and minimum output."

[taxonomies]
tag = ["Ethereum", "PropAMM", "Formal Verification"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/launching-multi-leg-swaps-with-formally-verified-guarantees/cover.jpg"
math = false
+++

*How the LambdaClass [PropAMM Router](@/posts/inside-the-propamm-routers-first-billion-dollars.md) splits orders, handles failed legs, and protects the user's minimum output.*

Liquidity remains a pain point for [PropAMMs](@/posts/propamms-pushing-ethereum-to-the-next-level-of-finance.md), especially when a single venue can fill only part of an order. With this release, a single swap can draw on liquidity from several PropAMM venues. The router uses each selected venue's quote for the portion it can fill and sends any remaining input to a fallback (Uniswap V3), all in one transaction.

We used formal verification to give users stronger guarantees about how the router handles their funds in a multi-leg swap. We checked that the router accounts for the full input even when some legs fail, and that a swap succeeds only if the recipient gets at least the requested minimum.

## How the router splits an order

The router starts by gathering candidates from authorized PropAMM venues. It uses their quotes and available capacity to plan up to five PropAMM legs, each assigning a portion of the order to one venue. The router attempts each leg within the same transaction and checks what it delivers against that leg's minimum.

If a particular leg reverts or delivers too little, the router rolls back the leg, including its input transfer. It combines the input assigned to failed legs with any input it left unallocated. If there's a remainder, the router sends it to the fallback (Uniswap V3) in a single swap.

Suppose you're swapping 1,000 USDC. Venue A offers a good quote for 600 USDC, and venue B can fill another 250 USDC. A single-venue swap would send the full order to one venue. The new routing path can use both quotes and send the remaining 150 USDC to Uniswap.

<figure>
  <video autoplay loop muted playsinline width="1600" height="900" aria-label="Animated example of a 1,000 USDC swap filling across five PropAMM legs: 400 USDC on venue A, 250 on B, 150 on C, and 100 each on D and E" style="width: 100%; height: auto; display: block;">
    <source src="/images/2026/launching-multi-leg-swaps-with-formally-verified-guarantees/multi-leg-swaps.mp4" type="video/mp4">
  </video>
  <figcaption>A 1,000 USDC swap splitting across up to five PropAMM legs in a single transaction.</figcaption>
</figure>

| Destination | Planned input | Executed input if venue B fails |
| --- | ---: | ---: |
| Venue A | 600 USDC | 600 USDC |
| Venue B | 250 USDC | 0 USDC |
| Uniswap fallback | 150 USDC | 400 USDC |
| **Total** | **1,000 USDC** | **1,000 USDC** |

If venue B fails, its 250 USDC joins the 150 USDC that was already headed to Uniswap. The router attempts one swap for 400 USDC and adds the resulting output to what venue A delivered. If the fallback fails or the total output falls below the user's minimum, the whole transaction reverts, including venue A's leg. The transaction still costs gas.

For this release, we used [Halmos](https://github.com/a16z/halmos) and [Z3](https://github.com/z3prover/z3) to verify key properties of multi-leg swaps. Halmos is a symbolic testing tool for smart contracts on the Ethereum Virtual Machine. We ran our Solidity checks against the compiled router with symbolic inputs, allowing the solver to search for cases that would violate an assertion within the model.

In `SplitExecution.t.sol`, the test subtracts the input spent by successful legs (`sumIn`) from the order size (`a`). It checks that any remainder goes to the fallback (Uniswap) in a single swap and that the router reports exactly what the venues and fallback delivered. The custody checks apply the same approach to balances. The caller starts with more tokens than the order requires, and the router starts with funds of its own, so the checks can catch an overcharge or the use of funds already held by the router.

```solidity
assertLe(sumIn, a, "C3: venue legs took more than the order");
uint256 rem = a - sumIn;
if (rem == 0) {
    assertEq(uni.swapCount(), 0, "C3: Uniswap ran with nothing left");
    assertEq(amountOut, sumOut, "C3: amountOut != venue deliveries");
} else {
    assertEq(uni.swapCount(), 1, "C3: remainder not coalesced into one Uniswap swap");
    assertEq(uni.swapIns(0), rem, "C3: Uniswap swapped something other than the remainder");
    assertEq(amountOut, sumOut + uni.U(rem), "C3: amountOut != venue deliveries + U(rem)");
}
```

## What a successful swap must guarantee

The *custody checks* track where funds go during a successful swap. They compare the caller's, recipient's, fee recipient's, and router's balances before and after the swap. They also check whether the router leaves any token allowances in place.

- **Spend exactly the specified input.** The caller pays `amountIn`. The execution checks also require the successful legs and the fallback to account for that amount, even when several legs fail.
- **Deliver at least the user's minimum.** The reported `amountOut` must match what the recipient receives. On the fee-bearing path, the recipient must still receive at least `amountOutMin` after the frontend fee. The custody checks cover ERC-20 and ETH variants.
- **Account for funds held and delivered.** The checks require the router to preserve its starting balances, account for tokens sent or refunded by venues, finish with the same ETH balance, and clear allowances to venues and Uniswap. For ERC-20 outputs, the checks also account for all output delivered by the swap, including the portion owed to the fee recipient.

In `SplitCustody.t.sol`, the test subtracts the recipient's starting output balance, `recipient0`, from their final balance. It checks that the increase equals the reported output and meets the user's minimum.

```solidity
uint256 toRecipient = _out(m, RECIPIENT) - recipient0;
assertEq(toRecipient, amountOut, "K2: recipient received other than amountOut");
assertGe(amountOut, amountOutMin, "K2: amountOut below amountOutMin");
```

## What if Uniswap alone would have paid more?

Imagine that the user sets a minimum of 90 output tokens. A split that delivers 91 meets that minimum, even if sending the whole order to Uniswap would have delivered 100. For `swapSplitV1`, we formalized a property called *no-regret*. Under the model's assumptions, a successful split delivers at least as many output tokens as sending the entire order to Uniswap. The comparison covers token output and excludes gas costs.

A direct proof timed out even with one venue, so we split the argument in two. Halmos first checks a set of facts about a successful execution. Each successful leg meets its proportional minimum and has passed the quote comparison against a Uniswap reference. At most one executed leg is partial, and the fallback accounts for the remainder in one swap. The returned output must also equal the sum of what those legs and the fallback actually delivered. A Z3 lemma then uses those facts and the model's assumptions to establish the output inequality.

The limit on partial legs matters because their proportional minimums are rounded down. With at most one partial leg, the arithmetic proof can bound the effect of rounding.

The argument assumes that Uniswap's average exchange rate does not improve with size, its quotes succeed and match execution, the pool stays fixed during the transaction, and the arithmetic fits within the stated bounds. If a venue trades against the same Uniswap pool before the fallback runs, it can change the baseline. Uniswap V3 rounding can also affect the average-rate assumption on very small swaps. The aggregate `amountOutMin` check still enforces the user's chosen floor. The fallback only has to make up the shortfall left by the successful legs.

## What a deliberately broken swap taught us

We deliberately changed the router to see whether the checks would catch errors such as dropping a failed leg's input from the fallback. One change exposed a gap in our fee specification. With a zero fee, the modified router could send one unit of output to the wrong address and still satisfy the fee assertion. The assertion checked the fee against the combined amount that reached the intended recipients. It needed to account for the missing unit as well.

We added a property requiring all delivered ERC-20 output to reach its intended recipients, with unrelated donations accounted for separately. The same change to the router then failed the check. The property now captures both what fee is owed and where the output goes.

## What the checks cover

The custody checks use a model with one venue. We checked the conditions behind the no-regret proof across the full route with one venue on both pricing paths. With two venues, the check completed on the IPropAMMFillable path and timed out on the blind-probing path.

For larger cases, we checked each stage separately. Candidate gathering must return only valid, authorized venues. The planner must allocate the input correctly and preserve the price conditions. Execution must uphold the plan's guarantees even when legs fail. The planning checks cover waterfall allocation with up to six candidates and sorting by rate with up to four. The execution checks cover plans with up to five venue legs.

These properties apply to successful swaps within the documented models and bounds. The models exclude gas consumption, reentrancy, and arbitrary token behavior. Check [our docs](https://github.com/lambdaclass/propamm-router-contracts/blob/a03e4ef4892d3d77b27868b0500b07ac536d8934/formal_verification/README.md) for more information.

## Closing words

Formal verification gives us a way to carry those guarantees forward as the LambdaClass PropAMM Router evolves. As we improve how the router finds and uses liquidity, we can rerun the same checks to see whether each change still honors the terms the user set for the swap.
