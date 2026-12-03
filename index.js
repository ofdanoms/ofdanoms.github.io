/**
 * @type {HTMLDivElement}
 */
let TaskList = null //btw it was meant to be a canvas originally then i got lazy
/**
 * @type {HTMLInputElement}
 */
let taskName = null
/**
 * @type {HTMLSelectElement}
 */
let priority = null
/**
 * @type {HTMLInputElement}
 */
let hyperlink = null
/**
 * @type {HTMLSelectElement}
 */
let randomPriority = null

/**
 * @type {HTMLAnchorElement[]}
 */
let emptyTaskMsgs = []
let counts = [0,0,0]
/**
 * @type {{name: string,hyperlink: string , priority: string, element: HTMLLIElement}[]}
 */
let tasks = []

function createTask(name, prior, hyper){
	if(TaskList && taskName && priority){
		console.log("creating task...",name,", ",prior)
		let alreadyExists = false
		let localCounts = [0,0,0]

		for(let i = 0; i < tasks.length; i++){
			if(tasks[i].name == name){
				tasks[i].priority = prior
				tasks[i].hyperlink = hyper
				alreadyExists = true

				tasks[i].element.children[0].textContent = prior.replace("P"," p") + ": " + name
				if(hyper != ""){
					tasks[i].element.children[0].href = hyper
				}else{
					tasks[i].element.children[0].removeAttribute("href")
				}

				let newPrio = "lowPriority"

				if(prior == "medium priority"){
					newPrio = "mediumPriority"
				}
				if(prior == "high priority"){
					newPrio = "highPriority"
				}

				tasks[i].element.children[0].className = newPrio
			}
		}
		if(!alreadyExists){
			let el = document.createElement("li")
			tasks.push({
				name: name, 
				hyperlink: hyper,
				priority: prior, 
				element: el
			})
			let textel = document.createElement("a")
			if(prior == "low priority"){
				textel.className = "lowPriority"
			}else if(prior == "medium priority"){
				textel.className = "mediumPriority"
			}else if(prior == "high priority"){
				textel.className = "highPriority"
			}
			textel.textContent = textel.className.replace("P"," p") + ": " + name

			if(hyper != ""){
				textel.href = hyper
			}
			
			TaskList.appendChild(el)
			el.appendChild(textel)

		}else{
			console.log(prior)
			if(prior == "remove"){
				for(let i = 0; i < tasks.length; i++){
					let task = tasks[i]

					if(task.name == name){
						task.element.remove()
						console.log(task.element.parentElement)
						tasks.splice(i,1)
					}
				}
			}
			
		}

		for(let i = 0; i < tasks.length; i++){
			if(tasks[i].priority == "low priority"){
				localCounts[0] += 1
			}
			if(tasks[i].priority == "medium priority"){
				localCounts[1] += 1
			}
			if(tasks[i].priority == "high priority"){
				localCounts[2] += 1
			}
		}
		counts = localCounts
		if(counts[0] < 1){
			emptyTaskMsgs[0].hidden = false
		}else{
			emptyTaskMsgs[0].hidden = true
		}
		if(counts[1] < 1){
			emptyTaskMsgs[1].hidden = false
		}else{
			emptyTaskMsgs[1].hidden = true
		}
		if(counts[2] < 1){
			emptyTaskMsgs[2].hidden = false
		}else{
			emptyTaskMsgs[2].hidden = true
		}
	}
	
	let parsed = `{"tasks": [`
	for(let i = 0; i < tasks.length; i++){
		let t = tasks[i]
		parsed = `${parsed}{"name": "${t.name}", "priority": "${t.priority}", "hyperlink": "${t.hyperlink}"}`
		if(tasks[i + 1]){
			parsed = parsed + ", "
		}
	}
	parsed = parsed + "]}"
	console.log(parsed)
	localStorage.setItem("tasks",parsed)
	console.log(tasks)
}
function changedPrio(){
	let prior = priority.value
	if (priority){
		if(priority.value == "low priority"){
			priority.className = "lowPriority"
		}
		if(prior == "medium priority"){
			priority.className = "mediumPriority"
		}
		if(prior == "high priority"){
			priority.className = "highPriority"
		}
		if(prior == "remove"){
			priority.className = "removed"
		}
	}
}
function changedRandPrio(){
	let prior = randomPriority.value
	if (priority){
		if(prior == "low priority"){
			randomPriority.className = "lowPriority"
		}
		if(prior == "medium priority"){
			randomPriority.className = "mediumPriority"
		}
		if(prior == "high priority"){
			randomPriority.className = "highPriority"
		}
		if(prior == "any"){
			randomPriority.className = "removed"
		}
	}
}
function pickRandomTask(prior){
	let toPick = tasks.filter(task => task.priority == prior || prior == "any")

	if(toPick.length == 0){
		alert("No tasks to pick")
		return
	}

	let rand = Math.floor(Math.random() * (toPick.length))
	console.log(rand)
	if(rand >= 0){
		alert("Your task is: " + toPick[rand].name)
	}
}
function toggleDarkMode(){
	let body = document.getElementById("body")
	let tasks2change = [
		document.getElementsByClassName("lowPriority"), 
		document.getElementsByClassName("mediumPriority"), 
		document.getElementsByClassName("highPriority")
	]
	if(body.id == "bodyDarkmode"){
		body.id = "body"
	}else{
		body.id = "bodyDarkmode"
	}
	for(let i = 0; i < tasks2change.length; i++){
		let toChange = tasks2change[i].item(i)
		if(toChange.className == "lowPriority" || toChange.className == "mediumPriority" || toChange.className == "highPriority"){
			toChange.className = toChange.className + "Darkmode"
			toChange.children[0].className = toChange.children[0].className + "Darkmode"
		}else{
			toChange.className = toChange.className.replace("Darkmode","")
			toChange.children[0].className = toChange.children[0].className.replace("Darkmode","")
		}
	}
}

window.onload = function(){
	TaskList = document.getElementById("tasks")
	taskName = document.getElementById("taskName")
	priority = document.getElementById("priority")
	hyperlink = document.getElementById("hyperlink")
	randomPriority = document.getElementById("randomPriority")

	emptyTaskMsgs = [
		document.getElementById("lowPrio"),
		document.getElementById("medPrio"),
		document.getElementById("highPrio")
	]
	changedPrio()
	changedRandPrio()

	let cookies = localStorage.getItem("tasks")
	if(cookies != ""){
		let json = JSON.parse(cookies)
		let savedTasks = json.tasks
		if(savedTasks){
			for(let i = 0; i < json.tasks.length; i++){
				let newtask = savedTasks[i]
				createTask(newtask.name,newtask.priority,newtask.hyperlink)
			}
		}
	}
	console.log(cookies)
}