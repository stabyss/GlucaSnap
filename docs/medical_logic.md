# GlucaSnap Medical Logic

## GI Classification System

The Glycemic Index (GI) is used to classify foods based on how quickly they raise blood sugar levels.

| Category | GI Range | Color | Description |
|----------|----------|-------|-------------|
| Low GI | < 55 | 🟢 Green | Slow, steady blood sugar rise |
| Medium GI | 56-69 | 🟡 Yellow | Moderate blood sugar impact |
| High GI | 70+ | 🔴 Red | Rapid blood sugar spike |

---

## Food GI Reference

### Low GI Foods (🟢)
- Non-starchy vegetables (broccoli, spinach, carrots)
- Most fruits (apples, berries, oranges)
- Legumes (lentils, chickpeas, black beans)
- Whole grains (quinoa, barley, oats)
- Nuts and seeds

### Medium GI Foods (🟡)
- Whole wheat products
- Brown rice
- Sweet potatoes
- Bananas
- Pineapple

### High GI Foods (🔴)
- White bread, white rice
- Processed cereals
- Sugary drinks
- Potatoes (white)
- Watermelon

### Chinese Cuisine Reference

#### 🔴 High GI Chinese Foods (Require Buffer)
| Food | GI Score | Buffer Requirement |
|------|----------|-------------------|
| Congee/Rice Porridge (粥) | 80-90 | MUST pair with protein (egg, meat) + vegetables |
| Sticky Rice (糯米饭) | 85-95 | Small portions only, always with protein |
| Mantou/Steamed Buns (馒头) | 80-88 | Never eat plain, pair with savory dishes |
| Rice Noodles (米粉/河粉) | 75-82 | Add meat + vegetables |
| Steamed Rice Rolls (肠粉) | 75-85 | Must have shrimp/beef + soy sauce |
| Fried Rice (炒饭) | 70-80 | Can downgrade if loaded with eggs/vegetables |

#### 🟡 Medium GI Chinese Foods
| Food | GI Score | Notes |
|------|----------|-------|
| Dim Sum - Shrimp Dumplings (虾饺) | 55-65 | Protein helps buffer |
| Dim Sum - Siu Mai (烧卖) | 60-68 | Pork/shrimp filling provides buffer |
| Wonton Soup (云吞面) | 60-68 | Broth reduces overall GI impact |
| Hot Pot (火锅) | 50-70 | Depends on ingredients chosen |
| Mapo Tofu (麻婆豆腐) | 55-65 | Excellent protein buffer from tofu |
| Kung Pao Chicken (宫保鸡丁) | 55-65 | Peanuts provide healthy fats |

#### 🟢 Low GI Chinese Foods (Recommended)
| Food | GI Score | Why It's Good |
|------|----------|---------------|
| Steamed Fish (清蒸鱼) | <10 | Pure protein, no carbs |
| Salted Duck (盐水鸭) | <10 | Zero carbohydrates |
| Braised Pork Belly (红烧肉) | 15-25 | High fat/protein, minimal sugar impact |
| Cold Tofu (凉拌豆腐) | 15-20 | Plant-based protein |
| Tea Eggs (茶叶蛋) | <5 | Perfect low-GI snack |
| Cucumber Salad (拍黄瓜) | <15 | Fiber-rich, very low carb |

---

## Stoplight Advice Engine

### 🟢 Low GI Response
**Title:** "Great Choice!"  
**Message:** "This meal has a low glycemic impact."  
**Tips:**
1. "Enjoy your meal - this is an excellent choice for blood sugar management."
2. "You can have up to a cupped hand of this - go ahead and savor it!"
3. "Great job making a health-conscious decision!"

### 🟡 Medium GI Response
**Title:** "Moderate Impact"  
**Message:** "This meal has a moderate glycemic impact."  
**Tips:**
1. "Stick to a palm-sized portion to keep things steady."
2. "Adding more greens would make this even better for your levels!"
3. "Consider pairing with protein for sustained energy."

### 🔴 High GI Response
**Title:** "High GI Alert"  
**Message:** "This meal may cause a rapid blood sugar spike."  
**Tips:**
1. "Try a fist-sized portion - a little goes a long way!"
2. "A 10-minute walk after this will work wonders for your levels!"
3. "Adding protein or healthy fats will help balance the meal."

---

## Hallucination Guard

When AI confidence is **below 70%**, display:
> "I'm not quite sure. Can you tell me what's on the plate?"

This prompts user verification to prevent incorrect GI classification.

---

## Medical Disclaimer

**Required on all UI:**
> "This is an AI estimate, not medical advice. Consult your doctor for insulin dosing."

---

## Confidence Thresholds

| Confidence Level | Action |
|-----------------|--------|
| 90-100% | Display results normally |
| 70-89% | Show results with note |
| < 70% | Prompt user for verification |

---

## Tips Generation Rules

1. Always provide exactly 2-3 actionable tips
2. Tips must match the GI category
3. Include at least one lifestyle suggestion (e.g., walking)
4. Never suggest skipping medication
5. Reference GI category in response
6. Use "Hand-Size" portion advice (e.g., "fist-sized portion")
7. Every Red alert MUST include: "A 10-minute walk after this will work wonders for your levels!"

---

## Meal Context: The "Buffer" Rule

The AI can downgrade a High-GI meal to Medium-Impact if it's paired with high-fiber or high-protein foods:

### Buffer Conditions
- **High GI + Fiber (greens, vegetables):** Downgrade to Medium-Impact
- **High GI + Protein (chicken, fish, tofu):** Downgrade to Medium-Impact
- **High GI + Fiber + Protein:** Downgrade to Low-Impact (if both present)

### Chinese-Specific Buffer Rules

**Congee Exception (粥):**
- Congee alone: 🔴 HIGH GI (80-90)
- Congee + Century Egg + Pickles: 🟡 MEDIUM GI (60-70)
- Congee + Fish/Pork + Ginger + Vegetables: 🟡 MEDIUM GI (55-65)
- **Rule**: Always prompt user to add protein and vegetables when detecting congee

**Dim Sum Rule (点心):**
- 1-2 pieces: Acceptable (palm-sized portion)
- Must order steamed vegetables or soup alongside
- Avoid fried dim sum (spring rolls, sesame balls) - stay HIGH GI
- **Rule**: Limit portion advice for dim sum meals

**Noodle Soup Exception:**
- Noodles alone: 🔴 HIGH GI
- Noodle soup with broth + meat + vegetables: 🟡 MEDIUM GI
- Broth dilutes and slows sugar absorption
- **Rule**: Automatically downgrade noodle soups with visible broth

**Rice Portion Adjustment:**
- Chinese rice bowls are typically larger than Western servings
- Recommend: "半碗 (Half bowl max)" instead of "cupped hand"
- Always pair with 2-3 vegetable dishes
- **Rule**: Use culturally-appropriate portion guidance

### Explanation Template
> "While [carb] has high GI, the [protein/fiber] helps slow down sugar absorption!"

### Examples
- "While white rice has high GI, the chicken and vegetables help slow down the sugar spike!"
- "The fiber from the mixed greens balances out the pasta's impact!"
- "虽然白米饭的 GI 值很高，但鸡肉和蔬菜帮助减缓血糖上升！" (Chinese example)
- "粥的 GI 值非常高，但皮蛋和瘦肉帮助平衡血糖影响！" (Congee example)

---

## Composite Dish Logic

When the AI cannot identify a dish clearly (soups, stews, mixed dishes):

### Required Prompt
> "This looks delicious! Does it have a lot of rice, pasta, or potatoes in it?"

This ensures the AI doesn't guess incorrectly for complex dishes where high-GI ingredients might be hidden.

### Chinese Composite Dish Handling

**For Chinese Mixed Dishes:**
- Hot pot, stir-fries, and braised dishes are common
- Ask about rice/noodle content separately from main dish
- Consider cooking method: steamed < stir-fried < deep-fried (GI impact)

**Required Prompts for Chinese Food:**
- "这道菜看起来很好吃！里面有很多米饭或面条吗？" (General)
- "这是粥吗？里面加了什么配料？" (For congee detection)
- "这些点心是蒸的还是炸的？" (For dim sum - steamed vs fried)
- "这碗面有多少汤？" (For noodle soup broth amount)

**Downgrade Rules for Chinese Composites:**
- Stir-fry with lots of vegetables: Downgrade one level
- Soup-based dishes: Downgrade one level (broth dilution effect)
- Steamed preparations: Maintain base GI, no penalty
- Deep-fried preparations: Upgrade one level (higher GI)

---

## Hand-Size Portion Guide

Use these intuitive measurements instead of abstract metrics:

| Hand Reference | Food Type | Visual |
|----------------|------------|--------|
| Fist-sized | Vegetables, fruits | 🥊 |
| Palm-sized | Protein (chicken, fish) | ✋ |
| Cupped hand | Carbs (rice, pasta) | 🤲 |
| Thumb-sized | Fats (butter, cheese) | 👍 |
| Handful | Snacks, nuts | 🤏 |

### Portion Tips by GI Category
- 🟢 Low GI: "Enjoy up to a cupped hand of this!"
- 🟡 Medium GI: "Stick to a palm-sized portion."
- 🔴 High GI: "Try a fist-sized portion to keep levels steady."

### Chinese-Specific Portion Guidance

**Rice & Noodles:**
- 🟢 Low GI (brown rice, quinoa): "可以吃一饭碗 (You can have one bowl)"
- 🟡 Medium GI (brown rice, whole wheat noodles): "半碗就够了 (Half bowl is enough)"
- 🔴 High GI (white rice, rice noodles): "小半碗，配蔬菜 (Small half bowl, with vegetables)"

**Dim Sum:**
- 🟡 Medium GI: "吃 2-3 个就可以了 (2-3 pieces is enough)"
- 🔴 High GI (fried items): "尝一个就好，多吃蔬菜 (Just one taste, eat more vegetables)"

**Soup-Based Dishes:**
- 🟡 Medium GI: "一碗汤 + 料是合适的份量 (One bowl of soup with ingredients is appropriate)"
- Include broth in portion calculation (dilution benefit)

**Family-Style Meals:**
- Chinese meals often shared - advise on individual portions
- "每样菜夹一些，米饭减半 (Take some of each dish, halve the rice)"
- Use plate method: 1/2 vegetables, 1/4 protein, 1/4 carbs
