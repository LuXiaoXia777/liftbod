// 已核对的示范动作，按动作 ID 复用到所有详情入口。
// 坐姿绳索划船：https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/seated-row/vid-20084688
// 深蹲、卧推、侧平举：https://www.nsca.com/contentassets/116c55d64e1343d2b264e05aaf158a91/basics_of_strength_and_conditioning_manual.pdf
// 高位下拉：https://www.nasm.org/resource-center/blog/training/the-biomechanics-of-the-lat-pulldown-muscles-grip-and-form
// 哑铃推举：https://beatty.ucsf.edu/document/home-exercise-booklet#page=30
// 哑铃弯举：https://www.acefitness.org/resources/everyone/exercise-library/44/seated-biceps-curl/
// 俯身杠铃划船：https://www.youtube.com/watch?v=bm0_q9bR_HA（NASM）
// 杯式深蹲：https://www.nasm.org/resource-center/exercise-library/goblet-squat

const shoulderPress = [
  "坐稳，双脚踩实地面。双手将哑铃举到肩两侧，手腕保持在肘的上方。",
  "保持躯干稳定，把哑铃向上推至头顶上方，避免借腰后仰。",
  "屈肘慢慢将哑铃降回肩侧，再做下一次。",
];

const latPulldown = [
  "调整大腿压垫，坐稳，双脚踩实地面。双手握住横杆，手臂向上伸展。",
  "肘部向下、向身体两侧拉，将横杆拉向上胸，躯干保持稳定。",
  "缓慢放回横杆，手臂回到起始位置，保持对配重的控制。",
];

const lateralRaise = [
  "站稳，双手各握一只哑铃，放在身体两侧，手肘微弯。",
  "保持肘部弯曲的角度，将双臂向两侧抬到约肩高，避免耸肩或摆动身体。",
  "慢慢将哑铃降回身体两侧，再做下一次。",
];

export const exerciseSteps = {
  row: [
    "坐稳，双脚踩实踏板，膝盖微弯。双手握住把手，手臂向前伸，背部保持自然挺直。",
    "肘部贴近身体向后拉，把手拉到腰腹前，躯干保持稳定。",
    "短暂停顿，再慢慢伸直手臂，让把手回到起始位置。",
  ],
  press: shoulderPress,
  "library-7b899333c3b2": shoulderPress,
  pulldown: latPulldown,
  "library-f3ba4c8ecd18": latPulldown,
  raise: lateralRaise,
  "library-ca676a5dea4e": lateralRaise,
  squat: [
    "在深蹲架内将杠铃放在上背，双手握稳。起杠后退一步站稳，双脚约与肩同宽。",
    "屈髋屈膝下蹲，膝盖朝脚尖方向，脚掌始终踩实，蹲到能稳定控制的深度。",
    "用整个脚掌蹬地站起。完成一组后，把杠铃放回架上。",
  ],
  bench: [
    "仰卧在平凳上，双脚踩实地面，肩背贴稳凳面。双手握稳杠铃，把杠铃移到胸部上方。",
    "屈肘缓慢下放，让杠铃靠近胸部，手腕和前臂保持对齐。",
    "平稳向上推回起始位置，臀部保持贴凳。完成一组后，把杠铃放回架上。",
  ],
  curl: [
    "双手各握一只哑铃，手臂自然垂在身体两侧，掌心朝前。",
    "上臂贴近身体，弯曲手肘将哑铃举向肩部，手腕保持平直。",
    "缓慢伸肘，将哑铃降回两侧，避免借身体摆动完成动作。",
  ],
  "library-cc800f893599": [
    "双手正握杠铃，脚踩稳，膝盖微弯。从髋部向前折叠，背部保持平直，手臂自然下垂。",
    "躯干角度保持稳定，屈肘向后拉，让杠铃靠近躯干。",
    "慢慢伸肘将杠铃降回起始位置，身体保持稳定。",
  ],
  "library-b8788d77f03b": [
    "双手托住一只哑铃，竖直抱在胸前。双脚站稳，脚尖略向外。",
    "保持哑铃贴近胸前，屈髋屈膝下蹲，膝盖朝脚尖方向，脚掌踩实。",
    "蹲到能稳定控制的深度，然后用整个脚掌蹬地站起。",
  ],
};
