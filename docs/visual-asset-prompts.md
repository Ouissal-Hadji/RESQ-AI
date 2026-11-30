# RESQ AI Visual Asset Generation Prompts & Medical Review Log

All RESQ AI illustrations are stored locally under `public/images/first-aid/`.
During generation, `image-generator` produced 9 raster illustrations before exhausting server capacity (`ResourceExhausted HTTP 429`).
Following visual clinical review:

- **6 generated raster illustrations passed inspection** and were optimized to `720x540` WebP under `public/images/first-aid/`.
- **3 generated raster illustrations were rejected and excluded** due to anatomical or airway errors:
  - `recovery_position_1795874930941.jpg`: swapped upper/lower arms and insufficient airway head tilt.
  - `infant_back_blows_v2_1795874970897.jpg`: rescuer thumb obstructed the infant's mouth/nose and forearm was nearly horizontal rather than sloped downward.
  - `unresponsive_aed_pads_1795875149566.jpg`: both electrode pads were placed on the patient's right chest/flank instead of upper-right chest and lower-left lateral chest.
- **8 schematic vector SVG diagrams** were authored where clean 2D/anatomical diagrams represent placement accurately (`aed-pads.svg`, `direct-pressure.svg`, `layer-dressings.svg`, `embedded-object.svg`, `chemical-rinse.svg`, `loose-cling-film.svg`, `rest-seated.svg`, `autoinjector.svg`).

All active assets carry `medicalReviewStatus: 'pending-medical-review'` until checked by a qualified first-aid clinician.

## Shared Style Prompt Prefix

> Original semi-realistic clinical medical training-manual illustration, matte linework and soft neutral clinical shading, uniform warm off-white background `#F7F5F0`, muted navy (`#102A35` / `#3B5360`) and slate clothing with subtle teal (`#16A69A`) clinical accents, soft even lighting, strict accurate human anatomy (2 arms and 2 legs per person), calm facial expressions, landscape 4:3 framing, zero words, letters, numbers, arrows, logos, blood, or extra props.

## Ready-to-Run Prompts for Missing Visual Steps

When image-generation capacity resets, generate these missing steps and verify anatomy visually before registering them in `src/data/firstAidMedia.ts`:

### 1. `unresponsive/recovery-position` (`unresponsive:recovery-position`)
Full front-side view of one adult resting safely on their side in the clinical recovery position on a clean floor. The lower arm touching the floor extends straight out in front at 90 degrees with palm facing upward; the upper arm bends across the chest with the back of the upper hand tucked gently under the lower cheek keeping the head tilted slightly back and airway open; the upper knee is bent forward at 90 degrees resting on the floor for stability while the lower leg stays straight.

### 2. `severe-bleeding/tourniquet` (`severe-bleeding:tourniquet`)
Close anatomical side-three-quarter medical diagram of a manufactured black-and-grey strap windlass tourniquet applied cleanly around the upper arm above an elbow/forearm dressing site (no graphic blood), windlass rod secured neatly inside its retention clip.

### 3. `severe-bleeding/shock-position` (`severe-bleeding:shock-position`)
Side view of an adult lying flat on their back on a clean floor covered warmly up to chest height with a calm slate/grey blanket while a kneeling rescuer watches responsiveness and breathing calmly beside them.

### 4. `choking/mild-cough` (`choking:mild-cough`)
Adult seated or standing upright leaning forward slightly coughing naturally with an attentive calm companion standing slightly aside without striking their back.

### 5. `choking/adult-back-blows` (`choking:adult-back-blows`)
Side profile of a standing adult choking victim leaning well forward at the waist (~45 degrees). Rescuer stands behind and slightly to one side, supporting the patient's chest with one hand across the upper torso while preparing a firm heel-of-hand strike strictly between the shoulder blades.

### 6. `choking/adult-abdominal-thrusts` (`choking:adult-abdominal-thrusts`)
Three-quarter side-front view of a standing rescuer behind a leaning-forward adult, wrapping both arms gently around the waist with one clenched fist placed strictly in the soft midline abdomen just above the navel and clearly below the ribcage/breastbone, other hand grasping that fist cleanly.

### 7. `choking/infant-back-blows` (`choking:infant-back-blows`)
Side profile of a seated rescuer resting a forearm sloped clearly downward along their thigh toward the knee so an infant under 1 year lies face-down with head lower than hips. Supporting hand holds ONLY the infant's bony jawline edges from underneath leaving the nose, mouth, and throat completely uncovered; opposite heel of hand hovers between the infant's shoulder blades.

### 8. `choking/infant-chest-thrusts` (`choking:infant-chest-thrusts`)
Side profile of a seated rescuer supporting an infant under 1 year face-up along their downward-sloped forearm/thigh (head lower than body, back of head cradled safely in palm), placing strictly TWO fingertips of the opposite hand centered on the infant's breastbone just below the nipple line.

### 9. `burns/remove-jewelry` (`burns:remove-jewelry`)
Close clean view of one hand gently sliding a plain watch or ring carefully off an unburned wrist margin prior to swelling without disturbing injured forearm skin.

### 10. `breathing-difficulty/prescribed-inhaler` (`breathing-difficulty:prescribed-inhaler`)
Side-three-quarter view of an adult sitting upright calmly holding an unlabeled plain blue metered-dose inhaler attached cleanly to a clear tubular valved spacer mouthpiece held gently between the lips.

### 11. `allergic-reaction/shock-vs-upright` (`allergic-reaction:positioning`)
Side view of an adult resting flat on their back with legs supported slightly raised on a folded cushion while a rescuer monitors breathing calmly beside them (representing anaphylaxis faintness/shock positioning).

### 12. `fainting/head-between-knees` (`fainting:head-between-knees`)
Side profile of an adult sitting safely upright on a sturdy chair leaning forward gently with head lowered toward their knees and forearms supported comfortably on thighs.

### 13. `fainting/gradual-recovery` (`fainting:gradual-recovery`)
Calm adult who has regained full alertness sitting slowly upright with attentive helper supporting their shoulder steadily nearby on a clean floor.
