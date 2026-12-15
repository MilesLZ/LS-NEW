// Starter deck. Replace/extend via More → Sync & data → Import cards (JSON or CSV).
// Card: {id, course, ch, domain, tag, term, q, a, plain, opts?, ans?}
window.LS_DATA = (function(){
  const C = [];
  const add = (course, ch, domain, tag, term, q, a, plain, opts, ans) =>
    C.push({id: course.slice(0,3).toLowerCase()+'-'+(C.length+1), course, ch, domain, tag, term, q, a, plain, opts, ans});
  const S = 'Intro Statistics', B = 'Cell Biology';

  // ---- Statistics ----
  add(S,'1 · Describing data','Descriptive','definition','Mean','Define the sample mean.',
    'The sum of all observations divided by the number of observations: x̄ = Σxᵢ / n.',
    'Add every value up, then divide by how many values there are. It is the "balance point" of the data. Example: 2, 4, 9 → (2+4+9)/3 = 15/3 = 5. x̄ ("x-bar") is the sample mean, Σ means "add up", n is the count.');
  add(S,'1 · Describing data','Descriptive','definition','Median','Define the median.',
    'The middle value of the ordered data (the average of the two middle values if n is even). It is resistant to outliers.',
    'Sort the numbers and take the one in the middle. With an even count, average the two middle ones. One huge outlier barely moves it, which is why house prices are reported as medians.');
  add(S,'1 · Describing data','Descriptive','formula','Standard deviation','Give the formula for the sample standard deviation.',
    's = √[ Σ(xᵢ − x̄)² / (n − 1) ]',
    'Step 1: find the mean. Step 2: subtract it from each value and square the result. Step 3: add the squares. Step 4: divide by n − 1 (not n, to correct for using a sample). Step 5: take the square root. It tells you the typical distance of a value from the mean.');
  add(S,'1 · Describing data','Descriptive','definition','Interquartile range','What is the IQR?',
    'Q3 − Q1: the spread of the middle 50% of the data. Outliers lie beyond 1.5 × IQR from the quartiles.',
    'Q1 is the value 25% of the way up the sorted data and Q3 is 75% of the way up. Subtracting gives the width of the middle half. A point is flagged as an outlier if it is more than 1.5 × IQR below Q1 or above Q3.');
  add(S,'1 · Describing data','Descriptive','quiz','','A distribution is strongly right-skewed. Which is true?',
    'The mean is greater than the median — the long right tail pulls the mean up.',
    'Right-skewed means a long tail of large values. Those large values drag the mean upward but barely move the median, so mean > median.',
    ['The mean is less than the median','The mean is greater than the median','The mean equals the median','The mode is greater than the mean'],1);
  add(S,'1 · Describing data','Descriptive','quiz','','Which measure of spread is most resistant to outliers?',
    'The interquartile range.',
    'The IQR only looks at Q1 and Q3, so extreme values in the tails do not affect it. Range and standard deviation both use extreme values or squared distances.',
    ['Range','Standard deviation','Variance','Interquartile range'],3);

  add(S,'2 · Probability','Probability','definition','Independent events','Define independent events.',
    'Events A and B are independent if P(A ∩ B) = P(A)·P(B), equivalently P(A | B) = P(A).',
    'Knowing that one event happened tells you nothing about the other. Two fair coin flips are independent: P(both heads) = ½ × ½ = ¼.');
  add(S,'2 · Probability','Probability','formula','Bayes’ theorem','State Bayes’ theorem.',
    'P(A | B) = P(B | A)·P(A) / P(B)',
    'To flip a conditional probability around: multiply the probability of B given A by the prior probability of A, then divide by the overall probability of B. Used for medical tests: P(disease | positive) needs the disease base rate P(disease).');
  add(S,'2 · Probability','Probability','definition','Mutually exclusive events','Define mutually exclusive events.',
    'Events that cannot occur together: P(A ∩ B) = 0.',
    'If one happens, the other cannot. Rolling a 2 and rolling a 5 on a single die are mutually exclusive. Careful: this is NOT the same as independent — exclusive events with positive probabilities are always dependent.');
  add(S,'2 · Probability','Probability','problem','Expected value','A game pays $10 with probability 0.2 and $0 otherwise. What is the expected payout?',
    'E[X] = 10(0.2) + 0(0.8) = $2.',
    'Multiply each outcome by its probability and add: 10 × 0.2 = 2, and 0 × 0.8 = 0. So on average you win $2 per play.');
  add(S,'2 · Probability','Probability','quiz','','If P(A)=0.4, P(B)=0.5 and A, B are independent, P(A ∩ B) is…',
    '0.20 — multiply for independent events.',
    'Independent → P(A ∩ B) = P(A)P(B) = 0.4 × 0.5 = 0.20.',
    ['0.90','0.20','0.10','0.45'],1);
  add(S,'2 · Probability','Probability','concept','Law of large numbers','Explain the law of large numbers.',
    'As the sample size grows, the sample mean converges to the population mean.',
    'The more data you collect, the closer your average gets to the true average. Flip a coin 10 times and you may see 70% heads; flip it 10,000 times and you will be very near 50%.');

  add(S,'3 · Inference','Inference','definition','p-value','Define a p-value.',
    'The probability, assuming H₀ is true, of obtaining a test statistic at least as extreme as the one observed.',
    'Pretend the null hypothesis is true. The p-value is how surprising your data would be in that world. Small p → the data would be rare under H₀ → evidence against it. It is NOT the probability that H₀ is true.');
  add(S,'3 · Inference','Inference','formula','Confidence interval for a mean','Give the CI for a mean (σ unknown).',
    'x̄ ± t* · s/√n, with n − 1 degrees of freedom.',
    'Start at the sample mean and go up and down by a margin of error. The margin is a critical t-value (t*) times the standard error s/√n. Bigger n → smaller margin → narrower interval.');
  add(S,'3 · Inference','Inference','procedure','Hypothesis test steps','List the steps of a hypothesis test.',
    '1) State H₀ and Hₐ. 2) Pick α. 3) Compute the test statistic. 4) Find the p-value. 5) Reject H₀ if p < α; state the conclusion in context.',
    'Say what you assume and what you suspect; decide how much risk of a false alarm you accept (α); turn the data into one number; see how rare that number is under H₀; decide; then write the conclusion in plain words about the real situation.');
  add(S,'3 · Inference','Inference','definition','Type I error','Define a Type I error.',
    'Rejecting H₀ when H₀ is true (a false positive). Its probability is α.',
    'A false alarm: you claim an effect exists but it does not. The significance level α is exactly the chance of this mistake you are willing to accept.');
  add(S,'3 · Inference','Inference','quiz','','A 95% confidence interval means…',
    'If we repeated the procedure many times, about 95% of the intervals would contain the true parameter.',
    'The 95% describes the long-run success rate of the method, not the probability that this one interval contains the parameter (the parameter is fixed, the interval is random).',
    ['There is a 95% chance the parameter is in this interval','95% of the data lie in the interval','About 95% of such intervals would capture the true parameter','The p-value is 0.95'],2);
  add(S,'3 · Inference','Inference','exam','Exam tip: conclusions','How should a hypothesis-test conclusion be worded on the exam?',
    'Link the decision to the context: “At α = 0.05 there is (not) sufficient evidence that …”. Never say “accept H₀”.',
    'Always finish with a sentence about the real-world claim. If p ≥ α you “fail to reject H₀” — you did not prove it true, you just lack evidence against it.');

  // ---- Biology ----
  add(B,'1 · Cell structure','Structure','definition','Mitochondrion','What is the function of the mitochondrion?',
    'Site of aerobic respiration; produces most of the cell’s ATP.',
    'The cell’s power station. It burns glucose-derived fuel with oxygen and stores the energy as ATP, the molecule cells spend to do work. Cells that need lots of energy (muscle) have many.');
  add(B,'1 · Cell structure','Structure','definition','Ribosome','What do ribosomes do?',
    'Synthesise proteins by translating mRNA.',
    'Tiny machines that read the instructions carried by messenger RNA and join amino acids in the right order to build a protein.');
  add(B,'1 · Cell structure','Structure','definition','Golgi apparatus','What is the role of the Golgi apparatus?',
    'Modifies, sorts and packages proteins and lipids into vesicles for secretion or delivery.',
    'The cell’s post office: proteins arrive from the rough ER, get finishing touches (like sugar tags), are sorted, and are sent off in bubbles called vesicles.');
  add(B,'1 · Cell structure','Structure','concept','Prokaryote vs eukaryote','Contrast prokaryotic and eukaryotic cells.',
    'Prokaryotes lack a nucleus and membrane-bound organelles; eukaryotes have both.',
    'Bacteria (prokaryotes) keep DNA loose in the cytoplasm. Animals, plants and fungi (eukaryotes) keep DNA in a nucleus and have compartments such as mitochondria.');
  add(B,'1 · Cell structure','Structure','quiz','','Which organelle is the site of photosynthesis?',
    'The chloroplast.',
    'Chloroplasts contain chlorophyll in thylakoid membranes that capture light. Mitochondria do respiration, not photosynthesis.',
    ['Mitochondrion','Chloroplast','Golgi apparatus','Lysosome'],1);
  add(B,'1 · Cell structure','Structure','quiz','','The fluid mosaic model describes the…',
    'Plasma membrane.',
    'Proteins float in a flexible phospholipid bilayer like tiles in a moving mosaic.',
    ['Cell wall','Nuclear pore','Plasma membrane','Cytoskeleton'],2);

  add(B,'2 · Energy','Metabolism','formula','Cellular respiration','Write the overall equation for aerobic respiration.',
    'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy (≈ 30–32 ATP)',
    'One glucose plus six oxygen molecules is broken down into six carbon dioxide and six water molecules, releasing energy that is captured as roughly 30–32 ATP.');
  add(B,'2 · Energy','Metabolism','formula','Photosynthesis','Write the overall equation for photosynthesis.',
    '6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂',
    'The reverse of respiration: using light energy, plants combine six carbon dioxide and six water into one glucose and release six oxygen.');
  add(B,'2 · Energy','Metabolism','procedure','Stages of respiration','Name the stages of aerobic respiration in order.',
    'Glycolysis (cytosol) → Link reaction → Krebs cycle (matrix) → Oxidative phosphorylation (inner membrane).',
    'First glucose is split in the cytosol; pyruvate enters the mitochondrion and becomes acetyl-CoA; the Krebs cycle strips off electrons; the electron transport chain uses them to make most of the ATP.');
  add(B,'2 · Energy','Metabolism','definition','ATP','What is ATP?',
    'Adenosine triphosphate — the cell’s immediate energy currency; energy is released when it is hydrolysed to ADP + Pᵢ.',
    'A small molecule with three phosphate groups. Breaking off the last phosphate releases a usable burst of energy. Cells constantly recycle ADP back to ATP.');
  add(B,'2 · Energy','Metabolism','definition','Enzyme','What is an enzyme?',
    'A biological catalyst (usually a protein) that lowers activation energy without being used up.',
    'It makes a reaction happen faster by giving it an easier path. It fits its substrate at the active site and is released unchanged, ready to work again.');
  add(B,'2 · Energy','Metabolism','quiz','','Where does the Krebs cycle occur?',
    'In the mitochondrial matrix.',
    'Glycolysis is in the cytosol, the Krebs cycle is in the matrix, and the electron transport chain is on the inner membrane (cristae).',
    ['Cytosol','Mitochondrial matrix','Inner membrane','Nucleus'],1);
  // ---- Showcase: maths, diagrams, and every special card type ----
  const M='Showcase (maths & diagrams)';
  const add2=(o)=>C.push(Object.assign({domain:'',term:'',plain:'',a:''},o,{course:M,id:'show-'+(C.length+1)}));
  add2({ch:'1 · Maths',tag:'formula',term:'Quadratic formula',q:'State the quadratic formula for $ax^2+bx+c=0$.',
    a:'$$x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$$',plain:'Plug the three coefficients in. The part under the root, $b^2-4ac$ (the *discriminant*), tells you how many real roots there are: positive → two, zero → one, negative → none.'});
  add2({ch:'1 · Maths',tag:'formula',term:'Normal density',q:'Write the density of $X\\sim N(\\mu,\\sigma^2)$.',
    a:'$$f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$$',plain:'A bell curve centred at the mean $\\mu$; $\\sigma$ controls how wide it is.'});
  add2({ch:'1 · Maths',tag:'cloze',q:'The derivative of $\\sin x$ is {{$\\cos x$}} and the derivative of $e^{x}$ is {{$e^{x}$}}.',plain:'These are the two derivatives worth knowing cold.'});
  add2({ch:'1 · Maths',tag:'numeric',q:'Evaluate $\\int_0^{2} 3x^2\\,dx$.',num:8,tol:'0.01',a:'$\\left[x^3\\right]_0^2 = 8$',plain:'Integrate $3x^2$ to get $x^3$, then evaluate at 2 and subtract the value at 0: $8-0=8$.'});
  add2({ch:'1 · Maths',tag:'numeric',q:'A fair die is rolled twice. Probability of two sixes? (decimal or fraction)',num:0.027778,tol:'1%',a:'$\\frac16\\cdot\\frac16=\\frac1{36}\\approx0.0278$'});
  add2({ch:'2 · Diagrams',tag:'diagram',q:'Label the parts of the graph of $y=x^2$.\n```fig\nfig 360x240 x=-3..3 y=-1..9 grid axes xlabel="x" ylabel="y"\nplot y=x^2 from -3 to 3 "?parabola" at=(2.2,6.5)\npoint V (0,0) "?vertex"\npoint P (2,4) "?point on the curve"\narrow (0,6)->(0,0.4) "?axis of symmetry" dashed at=(-1.3,4.8)\n```',
    a:'1 = parabola, 2 = vertex, 3 = point on the curve, 4 = axis of symmetry',plain:'The vertex is the turning point; the dashed line through it is the axis of symmetry.'});
  add2({ch:'2 · Diagrams',tag:'diagram',q:'Name each part of this right triangle.\n```fig\nfig 320x220 x=-1..6 y=-1..4\npoly (0,0)(5,0)(5,3) "?right triangle" at=(3.4,0.9)\nline (0,0)-(5,0) "?adjacent" at=(2.5,-0.4)\nline (5,0)-(5,3) "?opposite" at=(5.6,1.5)\nline (0,0)-(5,3) "?hypotenuse" at=(2,2.2)\nangle (0,0) r=.8 from=0 to=31 "?θ" at=(1.2,0.3)\n```',
    a:'Hypotenuse is opposite the right angle; opposite/adjacent are relative to θ.',plain:'$\\sin\\theta=\\frac{\\text{opposite}}{\\text{hypotenuse}}$, $\\cos\\theta=\\frac{\\text{adjacent}}{\\text{hypotenuse}}$, $\\tan\\theta=\\frac{\\text{opposite}}{\\text{adjacent}}$.'});
  add2({ch:'2 · Diagrams',tag:'definition',term:'Vector addition',q:'How do two vectors add graphically?\n```fig\nfig 320x200 x=-1..6 y=-1..4\narrow (0,0)->(3,1) "a" color=#7c5cff\narrow (3,1)->(5,3) "b" color=#00b8a6\narrow (0,0)->(5,3) "a + b" thick\n```',
    a:'Place the tail of **b** at the head of **a**; the sum runs from the tail of **a** to the head of **b** (tip-to-tail).'});
  add2({ch:'3 · Procedures',tag:'sequence',term:'Solving a linear equation',q:'Put the steps for solving $3x+5=20$ in order.',steps:['Subtract 5 from both sides: $3x=15$','Divide both sides by 3: $x=5$','Check: $3(5)+5=20$ ✓'],plain:'Undo the addition first, then the multiplication, then verify.'});
  add2({ch:'3 · Procedures',tag:'sequence',term:'Scientific method',q:'Order the steps of a controlled experiment.',steps:['Ask a question','Form a testable hypothesis','Run the experiment, changing one variable','Collect and analyse data','Draw a conclusion']});
  add2({ch:'3 · Procedures',tag:'definition',term:'Comparison table',q:'Compare mean, median and mode.',a:'| Measure | Best for | Outlier-resistant? |\n|---|---|---|\n| Mean | symmetric data | no |\n| Median | skewed data | **yes** |\n| Mode | categories | yes |',plain:'Use the median when a few extreme values would drag the mean around.'});
  return C;
})();
