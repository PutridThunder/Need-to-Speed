<h1> Need To Speed</h1>

a physics-based automotive simulator based in javascript

to run the code, ensure you have all dependencies, then run: `parcal ./src/index.html`





environment: holds all world items. for ground elements, store ground friction

vehichle: holds vehichle information, chasis connected to suspension, which is connected to the tires
on user input, tires rotate on the ground, car moves due to the force of whe wheels on the ground, top speed will initially be fixed, will be variable later.

physics-calculation: uses known masses and forces from vehichle and environment tocalculate vehichle behaviour in the environement.

final-renderer: uses the physics calculation, as well as known models of the terrain and vehichle to renedr what is going on