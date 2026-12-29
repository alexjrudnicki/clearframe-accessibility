(function(){let e=[`Readability`,`Sentence complexity`,`Language and terminology`,`Information structure`,`Instructional clarity`,`AI response patterns`];function t(t,n,r,i,a,o=`Medium`,s=`Moderate`){return{category:e[t],title:n,explanation:r,impact:i,recommendation:a,priority:o,confidence:s}}let n={ease:t(0,`Low reading ease`,`The passage falls below the configured Flesch threshold.`,`Long sentences and multisyllable words may slow reading.`,`Try shorter sentences and familiar terms. Check with intended readers.`),long:t(1,`Long sentence`,`The sentence exceeds the shorter length threshold.`,`Readers may lose track of the subject.`,`Split at a change of idea.`,`Medium`,`High`),veryLong:t(1,`Very long sentence`,`The sentence exceeds the upper length threshold.`,`Remembering earlier details can take extra effort.`,`Lead with the main point and separate supporting details.`,`High`,`High`),nested:t(1,`Nested parentheses`,`One aside contains another.`,`Readers must keep several ideas in mind.`,`Move the inner aside to a separate sentence.`),clauses:t(1,`Several possible clauses`,`Several commas or connecting words appear together.`,`Relationships between ideas may be hard to follow.`,`Give each condition its own sentence.`),semis:t(1,`Repeated semicolons`,`Several parts are joined by semicolons.`,`The breaks between ideas may be unclear.`,`Use full stops or a list.`),qualifications:t(1,`Stacked qualifications`,`Several conditions modify the statement.`,`Exceptions may obscure the main rule.`,`State the general rule first, then list exceptions.`),complex:t(2,`Potentially complex wording`,`This matches an entry in the plain-language dictionary.`,`Unfamiliar wording can slow comprehension.`,`Check whether a familiar word preserves the meaning.`,`Low`,`Low`),jargon:t(2,`Potential jargon`,`This expression may be specific to a field.`,`Readers outside the field may interpret it differently.`,`Use concrete wording or explain the term.`),redundant:t(2,`Possible redundancy`,`These words may repeat a meaning.`,`Extra words add reading effort.`,`Check for repetition.`,`Low`),filler:t(2,`Possible filler`,`This expression may add little information.`,`It can distract or imply that a difficult task is easy.`,`Consider removing the phrase.`,`Low`),acronym:t(2,`Possibly unexplained acronym`,`An uppercase term appears without a recognized expansion.`,`Readers may not know the short form.`,`Spell it out at first use.`,`Medium`,`Low`),negative:t(2,`Possible double negative`,`Two negative forms occur close together.`,`Readers may reverse the intended meaning.`,`Try a direct positive statement.`),hedge:t(2,`Repeated hedging`,`Several uncertainty markers appear together.`,`The degree of certainty may be hard to judge.`,`Keep necessary uncertainty and explain its basis.`,`Low`),paragraph:t(3,`Long paragraph`,`This block exceeds the paragraph word limit.`,`It may be hard to find a specific idea.`,`Start a new paragraph when the subject changes.`),dense:t(3,`Dense text block`,`The block has many words without a blank line.`,`Readers may lose their place.`,`Break it into shorter labeled sections.`,`High`),headings:t(3,`No Markdown headings found`,`This longer text has no recognized section headings.`,`Scanning may take more effort.`,`Check the original formatting and add descriptive headings where useful.`),bullets:t(3,`Possible list`,`Several items appear separated by commas.`,`Individual items may be hard to find.`,`Consider bullets for parallel items.`,`Low`,`Low`),steps:t(3,`Possible step sequence`,`Several actions appear without numbered steps.`,`It may be difficult to resume a task.`,`Number actions in the order they occur.`),list:t(3,`Long list`,`Many list items appear in succession.`,`Scanning a long list can be demanding.`,`Group related items under subheadings.`),level:t(3,`Skipped heading level`,`The Markdown heading jumps more than one level.`,`Section relationships may be unclear.`,`Use the next heading level for a subsection.`),link:t(3,`Unclear link label`,`The link uses a generic label.`,`The destination may be unclear out of context.`,`Name the destination or action.`),caps:t(3,`Sustained capitals`,`Several consecutive words are capitalized.`,`Word shapes can be harder to distinguish.`,`Try sentence case.`),actions:t(4,`Combined actions`,`Multiple action verbs occur in the same instruction.`,`A step could be missed.`,`Separate actions into numbered steps.`,`High`),vague:t(4,`Vague reference`,`The phrase depends on unstated context.`,`Readers may not know which item to use.`,`Name the item or describe the exact action.`),direction:t(4,`Location-dependent instruction`,`The instruction refers to position.`,`Layouts can change across devices.`,`Refer to the control by its label.`),visual:t(4,`Visual cue`,`The instruction may depend on color or shape.`,`The cue might be unavailable to some readers.`,`Include a visible name or text equivalent.`,`High`,`Moderate`),technical:t(4,`Technical term to review`,`A specialist term may lack a definition.`,`Readers may have different background knowledge.`,`Explain the term briefly if it is unfamiliar.`,`Low`,`Low`),order:t(4,`Unclear sequence`,`The order is implicit or a step may be missing.`,`Readers may act at the wrong stage.`,`Specify prerequisites and the next step.`),time:t(4,`Imprecise timing`,`The timing has no clear anchor.`,`Readers may not know when to act.`,`Give a date, duration or observable event.`,`Low`),intro:t(5,`Introductory framing`,`The opening announces a response.`,`Useful information may be delayed.`,`Try starting with the answer.`,`Low`),conclusion:t(5,`Repeated closing`,`Another closing phrase appears.`,`Multiple endings may obscure the takeaway.`,`Keep one concise closing.`,`Low`),repeat:t(5,`Repeated sentence`,`An earlier sentence uses the same wording.`,`Repetition may obscure new information.`,`Remove unintended duplication.`,`Medium`,`High`),phrase:t(5,`Recurring phrase`,`A sequence of words appears several times.`,`Repeated wording can add noise.`,`Keep repetitions that aid orientation. Remove others.`,`Low`),disclaimer:t(5,`Repeated caveats`,`Several disclaimers appear.`,`Key cautions may be overlooked.`,`Group necessary cautions near the relevant action.`),question:t(5,`Question restatement`,`This phrase may repeat the prompt.`,`The answer may be harder to locate.`,`Keep context only where needed.`,`Low`,`Low`),depth:t(5,`Deep list nesting`,`List indentation suggests several levels.`,`It can be hard to track parent items.`,`Flatten the list or use sections.`),transition:t(5,`Elaborate transition`,`A long phrase connects ideas.`,`Extra framing may slow reading.`,`Use a short connector or remove it.`,`Low`),overload:t(5,`Possible information overload`,`The response exceeds the configured word budget.`,`Readers may struggle to prioritize details.`,`Start with a short summary and group optional detail.`,`Low`,`Low`)},r=e=>e.match(/(?:\p{L}\.)+\p{L}(?=\.|\b)|[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{N}]+|[.,](?=\d)\d+)*/gu)??[];function i(e){return e.replace(/\]\([^\n)]{1,2048}\)|(?:https?:\/\/|www\.)[^\s<>]+|^[ \t]{0,30}(?:#{1,6} |[-*+>] |\d+[.)] )|[*_`~]/gim,e=>e.startsWith(`]`)?` `.repeat(e.length):/^(?:http|www)/i.test(e)?`X`.padEnd(e.replace(/[.,!?;:]+$/,``).length)+(e.match(/[.,!?;:]+$/)?.[0]??``):` `.repeat(e.length))}function a(e){let t=[],n=0;function i(i){let a=e.slice(n,i),o=a.trim(),s=n+a.length-a.trimStart().length,c=r(o);c.length&&t.push({start:s,end:s+o.length,body:o,words:c}),n=i}for(let t of e.matchAll(/[.!?]+["'”’)]*(?=\s|$)|\n+/g)){let n=t.index+t[0].length;(t[0]!==`.`||!/\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|e\.g|i\.e|[a-z]|(?:[a-z]\.)+[a-z])\.$/i.test(e.slice(Math.max(0,n-12),n))||/\n/.test(e[n]??``))&&i(n)}return i(e.length),t}let o={one:1,once:1,two:1,three:1,people:2,business:2,every:2,family:3,area:3,idea:3,real:1,science:2,quiet:2,being:2,create:2,created:3,fire:1,hour:1,our:1,queue:1,does:1,asked:1,used:1,have:1,make:1,more:1,example:3,english:2,accessibility:6,accessible:4,language:2};function s(e){if(e.includes(`-`))return e.split(`-`).reduce((e,t)=>e+s(t),0);let t=e.normalize(`NFD`).toLowerCase().replace(/[^a-z]/g,``);if(Object.hasOwn(o,t))return o[t];let n=t.match(/[aeiouy]+/g)?.length??0;return/[^aeiouy]e$/.test(t)&&!/[^aeiouy]le$/.test(t)&&n--,/[^aeiouytd]ed$/.test(t)&&n--,/[^aeiouysxz]es$/.test(t)&&!/(?:ches|shes|ges|ces|[^aeiouy]les)$/.test(t)&&n--,n+=t.match(/ia(?![ln])|io(?!n)|eo(?!u)|ua(?![rl])/g)?.length??0,Math.max(1,n)}function c(e,t){let n=0,r=0,i=0;for(let t of e)for(let e of t.words)i++,n+=Array.from(e.replace(/[^\p{L}\p{N}]/gu,``)).length,r+=s(e);let a=i/(e.length||1),o=r/(i||1),c=e=>Math.round(e*100)/100,l=n=>i>=t&&e.length>=2?c(n):null;return{words:i,sentences:e.length,averageLength:c(a),syllablesPerWord:c(o),readingSeconds:Math.ceil(i*60/200),ease:l(206.835-1.015*a-84.6*o),grade:l(.39*a+11.8*o-15.59),ari:l(4.71*n/(i||1)+.5*a-21.43)}}let l={complex:`utilize|use
commence|begin
facilitate|help
prior to|before
in the event that|if
subsequently|later
ascertain|find out
approximately|about
in order to|to
at this point in time|now
accomplish|do
acquire|get
additional|more
advantageous|helpful
advise|tell
allocate|set aside
ameliorate|improve
anticipate|expect
apprise|tell
assistance|help
attempt|try
authorize|allow
cease|stop
cognizant of|aware of
commencement|start
communicate|share
comprehend|understand
concerning|about
conclude|end
consequently|so
constitutes|is
demonstrate|show
determine|find out
discontinue|stop
disseminate|share
due to the fact that|because
during the course of|during
endeavor|try
ensure|make sure
enumerate|list
establish|set up
evaluate|assess
examine|check
exceed|go beyond
excluding|except
expedite|speed up
expenditure|cost
finalize|finish
for the purpose of|to
frequently|often
furnish|give
has the ability to|can
implement|put in place
in accordance with|under
in addition to|besides
in advance of|before
in conjunction with|with
in excess of|more than
in lieu of|instead of
in relation to|about
in the absence of|without
in the near future|soon
inquire|ask
initiate|start
is required to|must
it is necessary to|you need to
locate|find
modify|change
necessitate|require
notify|tell
numerous|many
obtain|get
on a daily basis|daily
owing to|because of
participate|take part
per annum|each year
permit|allow
pertaining to|about
possess|have
provide assistance|help
purchase|buy
regarding|about
request|ask for
retain|keep
should you wish to|if you want to
sufficient|enough
terminate|end
thereafter|after that
transmit|send
undergo|go through
until such time as|until
utilization|use
verify|check
with regard to|about
within the context of|in`,jargon:`leverage|use
synergy|combined effect
circle back|return to this
touch base|talk
move the needle|make a difference
actionable insights|useful findings
best in class|leading
low hanging fruit|easy tasks
deep dive|close look
paradigm shift|major change
value proposition|benefit
bandwidth|time
streamline|simplify
operationalize|put into practice
at scale|for many people
core competencies|main skills
pain points|problems
ideate|develop ideas
think outside the box|try new ideas
align on|agree on`,redundant:`advance planning|planning
past history|history
end result|result
future plans|plans
basic fundamentals|basics
final outcome|outcome
repeat again|repeat
completely eliminate|eliminate
each and every|each
unexpected surprise|surprise
absolutely essential|essential
actual fact|fact`,filler:`simply
obviously
as you already know
it is important to note that
it should be noted that
needless to say
as a matter of fact
basically
clearly
of course`},u={minimumWords:30,easeBelow:50,long:25,veryLong:40,parentheses:2,clauses:3,semicolons:2,qualifications:2,hedges:3,paragraph:90,dense:160,headings:250,commas:4,list:9,indent:6,capitals:4,actions:2,steps:3,phraseLength:4,repetitions:3,disclaimers:2,overload:800},d=e=>r(i(e)).length,f=Object.entries(l).flatMap(([e,t])=>t.split(`
`).map(t=>{let[n,r]=t.split(`|`);return{rule:e,alternative:r,re:new RegExp(String.raw`(?<![\p{L}\p{N}])`+n.replaceAll(` `,String.raw`\s+`)+String.raw`(?![\p{L}\p{N}])`,`giu`)}})),p={negative:/\b(?:not|never|cannot|can't|don't|doesn't|isn't|no)\s+(?:\w+\s+){0,3}(?:never|without|nothing|no|none|unlikely|uncommon|impossible|unnecessary|incorrect)\b/gi,vague:/\b(?:click here|as mentioned above|do it as usual|follow the appropriate steps|do that|do this|the same thing|that one)\b/gi,direction:/\b(?:on (?:the |your )?(?:right|left)|above|below|top right|bottom left)\b/gi,visual:/\b(?:select|click|choose|use|press|tap) (?:the )?(?:green|blue|red|yellow|orange|round|square|black|purple) (?:option|button|icon|link|box)\b/gi,technical:/\b(?:webhook|endpoint|tokenization|embeddings?|backpropagation|latency|middleware|containerization|inference|hyperparameters?|oauth|cache|vectorization)\b(?!\s*(?:\(|means\b|is\b))/gi,order:/\b(?:when appropriate|at some point|as needed|in any order|when ready|before doing that|afterwards|then finally)\b/gi,time:/\b(?:soon|shortly|later|tomorrow|in a while|in due course|from time to time|recently)\b/gi,intro:/^(?:certainly|of course|absolutely|sure|i(?:'d| would) be happy to|here(?:'s| is) (?:a|an|the) (?:detailed|comprehensive|step.by.step)|let['’]s dive)\b/gi,question:/\b(?:you (?:asked|are asking)|your question (?:is|was)|to (?:answer|restate) your question)\b/gi,transition:/\b(?:with (?:all )?that (?:being )?said|moving on to the next point|in light of the aforementioned|taking all of this into account|without further ado|having said all of that)\b/gi};function m(t,o={}){if(t.length>5e4)throw RangeError(`Use at most 50,000 characters.`);let s={...u,...o};if(Object.values(s).some(e=>!Number.isSafeInteger(e)||e<1||e>5e4)||s.phraseLength>64||s.long>=s.veryLong)throw RangeError(`Use positive integer limits up to 50,000, phrase length up to 64 and increasing sentence limits.`);let l=i(t),m=a(l),h=c(m,s.minimumWords),g=[];function _(e,t,r,i){let a=n[e];g.push({...a,id:g.length,rule:e,start:t,end:r,recommendation:i?`Consider “`+i+`” if it preserves the intended meaning.`:a.recommendation})}function v(e,t,n=l,r=0,i){let a=0;for(let o of n.matchAll(t))++a>r&&_(e,o.index,o.index+o[0].length,i)}h.ease!==null&&h.ease<s.easeBelow&&_(`ease`,0,t.length),h.words>=s.overload&&_(`overload`,0,t.length);let y=/* @__PURE__ */ new Set,b=/* @__PURE__ */ new Map,x=0,S=0;for(let{start:e,end:n,words:r,body:i}of m){let a=t=>_(t,e,n);r.length>s.veryLong?a(`veryLong`):r.length>s.long&&a(`long`);let o=0;for(let e of i){if(e===`(`&&++o>=s.parentheses){a(`nested`);break}e===`)`&&(o=Math.max(0,o-1))}(i.match(/;/g)?.length??0)>=s.semicolons&&a(`semis`),(i.match(/,|\b(?:although|because|which|whereas|while|unless|however)\b/gi)?.length??0)>=s.clauses&&a(`clauses`),(i.match(/,/g)?.length??0)>=s.commas&&a(`bullets`),(i.match(/\b(?:unless|except|provided that|subject to|depending on|assuming|as long as|if|although)\b/gi)?.length??0)>=s.qualifications&&a(`qualifications`),(i.match(/\b(?:might|may|could|perhaps|possibly|potentially|probably|seems?|arguably|likely)\b/gi)?.length??0)>=s.hedges&&a(`hedge`);let c=i.match(/\b(?:open|click|select|press|go to|enter|type|save|choose|tap|download|install|close|restart|submit|copy|paste|upload|check|run|sign in)\b/gi);c&&c.length>=s.actions&&a(`actions`),c&&!/^\s*\d+[.)]\s/.test(t.slice(Math.max(0,e-12),e).split(`
`).pop()??``)?(x||(S=e),(x+=c.length)>=s.steps&&(_(`steps`,S,n),x=0)):x=0;let l=r.join(` `).toLowerCase();if(y.has(l))a(`repeat`);else{y.add(l);{let t=[...i.matchAll(/[\p{L}\p{N}]+/gu)];for(let n=0;n+s.phraseLength<=t.length;n++){let r=t[n+s.phraseLength-1],a=t[n].index,o=r.index+r[0].length,c=i.slice(a,o).toLowerCase(),l=(b.get(c)??0)+1;b.set(c,l),l>=s.repetitions&&(_(`phrase`,e+a,e+o),n+=s.phraseLength-1)}}}}for(let{re:e,rule:t,alternative:n}of f)v(t,e,l,0,n);for(let[e,t]of Object.entries(p))v(e,t);v(`conclusion`,/\b(?:in conclusion|to sum up|in summary|to conclude|in closing|to summarize|overall)\b/gi,l,1),v(`disclaimer`,/\b(?:as an ai|i cannot|i am not|i'm not|please note|keep in mind|disclaimer|this is not|consult a professional)\b/gi,l,s.disclaimers-1);let C=/* @__PURE__ */ new Set;for(let e of l.matchAll(/\b[A-Z]{2,10}\b/g)){let t=e[0];if(C.has(t)||/^(?:A|AN|THE|AND|OR|OF|TO|IN|ON|IS|IT|YOU|FOR|THIS|THAT|NOT|DO|NO|OK)$/.test(t))continue;C.add(t);let n=e=>r(e).map(e=>e[0]).join(``).toUpperCase().endsWith(t);if(l[e.index-1]===`(`&&n(l.slice(Math.max(0,e.index-150),e.index-1)))continue;let i=l.slice(e.index+t.length,e.index+160).match(/^\s*\(([^)]+)\)/);i&&n(i[1])||_(`acronym`,e.index,e.index+t.length)}for(let e of l.matchAll(/\b[A-Z]{2,}\b(?:[ \t]+[A-Z]{2,}\b)*/g))r(e[0]).length>=s.capitals&&_(`caps`,e.index,e.index+e[0].length);v(`link`,/(?<=\[)(?:here|click here|read more|more|this|link|learn more)(?=\]\()|\bclick here\b(?!\])/gi,t);let w=0,T=0,E=0,D=0;for(let e of t.split(`
`)){let t=e.match(/^ {0,3}(#{1,6})\s/)?.[1].length;t&&(t>w+1&&_(`level`,E,E+e.length),w=t);let n=e.match(/^(\s*)(?:[-*+]|\d+[.)])\s+/);if(n){++T===s.list&&_(`list`,E,E+e.length),n[1].replaceAll(`	`,`    `).length>=s.indent&&_(`depth`,E,E+e.length);let t=parseInt(n[0]);t>D+1&&D&&_(`order`,E,E+e.length),D=t||0}else D=T=0;E+=e.length+1}!w&&h.words>=s.headings&&_(`headings`,0,t.length);for(let e of t.matchAll(/[^\n]+(?:\n(?![ \t]*\n)[^\n]+)*/g)){if(/^\s*(?:[-*+]|\d+[.)]|#)\s/m.test(e[0]))continue;let t=d(e[0]);(t>=s.paragraph||t>=s.dense)&&_(t>=s.dense?`dense`:`paragraph`,e.index,e.index+e[0].length)}return{text:t,metrics:h,findings:g,summaries:e.map(t=>{let n=g.filter(e=>e.category===t).length;return{category:t,count:n,status:n>1?`Multiple issues detected`:n?`Review suggested`:!h.words||t===e[0]&&h.grade===null?`Insufficient information`:`No issues detected`}}),metadata:{date:(/* @__PURE__ */ new Date()).toISOString(),version:`0.1.0`,methodology:`0.1.0`,settings:s,limitations:`English heuristics require human review. Formatting may be lost. Grade estimates describe text, never reader ability. Check specialist meaning. No authorship or compliance verdict.`}}}self.onmessage=({data:e})=>self.postMessage(e.map(e=>m(e)))})();