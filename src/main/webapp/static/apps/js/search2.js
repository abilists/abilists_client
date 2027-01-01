function exceptionKeyByObj(e) {
    if(e.keyCode==37 || e.keyCode==38 || 
    		e.keyCode==39 || e.keyCode==40 ) {
        return false;
    }
    return true;
}

var timeout;
var ajaxLastNum = 0;

/*
// Multi search function
// 1, Event
// 2. row number in autocomplete
// 3. Url for the local object
// 4. Page(different title)
// 5. This
// 6. Column name
*/
function interverKeystroke(e, num, url, kind, ojb, optionId) {
	clearTimeout(timeout);
	timeout = setTimeout(function() {
		autoSrhItem(e, num, url, kind, ojb, optionId);
	}, 500);

}


/*
// Multi search function
// 1, Event
// 2. row number in autocomplete
// 3. Url for the local object
// 4. Page(different title)
// 5. This
// 6. Column name
*/
var showStringSize = 30;
function autoSrhItem(e, num, url, kind, ojb, optionId) {

	if(!exceptionKeyByObj(e)) {
		return false;
	}

	onReady(function() {

		// Option Item
		var optionItem = "";

		if (!isEmpty(optionId)) {
			optionItem = document.getElementById(optionId);
		}

		var searchForm = document.getElementById('searchForm');
		var inputs = searchForm ? searchForm.querySelectorAll('input[name=' + ojb.name + ']') : [];
		var inputSname = inputs[num];
		if(!inputSname) {
			return false;
		}
		if(inputSname.value.length < 2) {
			return false;
		}
		destroyPopoverEl(inputSname);

		var availableTags = [];
		var currentAjaxNum = ajaxLastNum;
		var searchBox = document.getElementById('search' + num);

		var para = '{"' + optionItem.name + '" : "' + optionItem.value + '", "' + 
			inputSname.getAttribute("name") + '" : "' + inputSname.value.replace(/"/g, '\\"') + '"}';

        var xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        ajaxLastNum = ajaxLastNum + 1;
        if (searchBox) {
        	searchBox.classList.add('input-spinner');
        }
        xhr.onreadystatechange = function() {
        	if (xhr.readyState === XMLHttpRequest.DONE) {
        		if (searchBox) {
        			searchBox.classList.remove('input-spinner');
        		}
        		if (xhr.status === 200 || xhr.status === 201) {
        			var data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        			if(currentAjaxNum == ajaxLastNum - 1) {
                    	if(!isBlank(data)) {
                    		availableTags = data;
                    		var statuses = document.getElementById('statuses');
                    		if (statuses) {
                    			statuses.innerHTML = '<li>' + data + '</li>';
                    		}
                    	}
                    	if (isAutocompleteVisible(inputSname)) {
                    		closeAutocomplete(inputSname);
                    		return false;
                    	}
                    	showAutocomplete(inputSname, availableTags, {
                    		renderItem: function(li, item) {
                    			renderSearchItem(li, item, kind, optionItem);
                    		},
                    		select: function(item) {
                    			selectSearchItem(inputSname, item, kind, optionItem);
                    		}
                    	});
                    	inputSname.focus();
                	}
        		} else {
                    var contentType = xhr.getResponseHeader("Content-Type");
                    if (xhr.status === 200 && contentType && contentType.toLowerCase().indexOf("text/html") >= 0) {
                        window.location.reload();
                    }
        		}
        	}
        };
        xhr.send(para);
	});
}

function renderSearchItem(li, item, kind, optionItem) {
	if(kind == "users") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "userName") {
			li.innerHTML += '<span>' + item.userName + '</span>';
		}
		if(optionItem.value == "userEmail") {
			li.innerHTML += '<span>' + item.userEmail + '</span>';
		}
	} else if(kind == "projects") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "upName") {
			li.innerHTML += '<span>' + item.upName + '</span>';
		}
		if(optionItem.value == "upExplain") {
			var str = item.upExplain;
			var res = str.substring(0, showStringSize);
			li.innerHTML += '<span>' + res + '</span>';
		}
	} else if(kind == "projectTech") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "uptKind") {
			li.innerHTML += '<span>' + item.uptKind + '</span>';
		}
		if(optionItem.value == "uptDetail") {
			var str = item.uptDetail;
			var res = str.substring(0, showStringSize);
			li.innerHTML += '<span>' + res + '</span>';
		}
		if(optionItem.value == "uptStatus") {
			li.innerHTML += '<span>' + item.uptStatus + '</span>';
		}
	} else if(kind == "tasks") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "utProgress") {
			li.innerHTML += '<span>' + item.utProgress + '</span>';
		}
		if(optionItem.value == "utTitle") {
			li.innerHTML += '<span>' + item.utTitle + '</span>';
		}
		if(optionItem.value == "utTask") {
			var str = item.utTask;
			var res = str.substring(0, showStringSize);
			li.innerHTML += '<span>' + res + '</span>';
		}
	} else if(kind == "tech") {
		li.setAttribute("data-value", item.msSkill);
		if(optionItem.value == "msSkill") {
			li.innerHTML += '<span>' + item.msSkill + '</span>';
		}
		if(optionItem.value == "msKind") {
			li.innerHTML += '<span>' + item.msKind + '</span>';
		}
		if(optionItem.value == "msName") {
			li.innerHTML += '<span>' + item.msName + '</span>';
		}
		if(optionItem.value == "msVersion") {
			li.innerHTML += '<span>' + item.msVersion + '</span>';
		}
		if(optionItem.value == "msExplain") {
			li.innerHTML += '<span>' + item.msExplain + '</span>';
		}
	} else if(kind == "role") {
		li.setAttribute("data-value", item.mrName);
		if(optionItem.value == "mrName") {
			li.innerHTML += '<span>' + item.mrName + '</span>';
		}
		if(optionItem.value == "mrCode") {
			li.innerHTML += '<span>' + item.mrCode + '</span>';
		}
		if(optionItem.value == "mrSkills") {
			li.innerHTML += '<span>' + item.mrSkills + '</span>';
		}
		if(optionItem.value == "mrPrefers") {
			li.innerHTML += '<span>' + item.mrPrefers + '</span>';
		}
	} else if(kind == "industry") {
		li.setAttribute("data-value", item.miLargeCategory);
		if(optionItem.value == "miLargeCategory") {
			li.innerHTML += '<span>' + item.miLargeCategory + '</span>';
		}
		if(optionItem.value == "miMiddleCategory") {
			li.innerHTML += '<span>' + item.miMiddleCategory + '</span>';
		}
		if(optionItem.value == "miCode") {
			li.innerHTML += '<span>' + item.miCode + '</span>';
		}
	} else if(kind == "reports") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "urReport") {
			var str = item.urReport;
			var res = str.substring(0, showStringSize);
			li.innerHTML += '<span>' + res + '</span>';
		}
	} else if(kind == "memo") {
		li.setAttribute("data-value", item.userId);
		li.innerHTML += '<img src="' + item.userImgAvatar + '" height="50">';
		if(optionItem.value == "userId") {
			li.innerHTML += '<span>' + item.userId + '</span>';
		}
		if(optionItem.value == "umMemo") {
			var str = item.umMemo;
			var res = str.substring(0, showStringSize);
			li.innerHTML += '<span>' + res + '</span>';
		}
	} else {
		console.log("Error search in data");
	}
}

function selectSearchItem(inputSname, item, kind, optionItem) {
	if(kind == "users") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
		if(optionItem.value == "userName") {
			inputSname.value = item.userName;
		}
		if(optionItem.value == "userEmail") {
			inputSname.value = item.userEmail;
		}
	} else if(kind == "projects") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
		if(optionItem.value == "upName") {
			inputSname.value = item.upName;
		}
	} else if(kind == "projectTech") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
		if(optionItem.value == "uptKind") {
			inputSname.value = item.uptKind;
		}
		if(optionItem.value == "uptDetail") {
			var str = item.uptDetail;
			var res = str.substring(0, showStringSize);
			inputSname.value = res;
		}
	} else if(kind == "tasks") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
		if(optionItem.value == "utProgress") {
			inputSname.value = item.utProgress;
		}
		if(optionItem.value == "utTitle") {
			inputSname.value = item.utTitle;
		}
	} else if(kind == "tech") {
		if(optionItem.value == "msSkill") {
			inputSname.value = item.msSkill;
		}
		if(optionItem.value == "msKind") {
			inputSname.value = item.msKind;
		}
		if(optionItem.value == "msName") {
			inputSname.value = item.msName;
		}
		if(optionItem.value == "msVersion") {
			inputSname.value = item.msVersion;
		}
		if(optionItem.value == "msExplain") {
			inputSname.value = item.msExplain;
		}
	} else if(kind == "role") {
		if(optionItem.value == "mrName") {
			inputSname.value = item.mrName;
		}
		if(optionItem.value == "mrCode") {
			inputSname.value = item.mrCode;
		}
		if(optionItem.value == "mrSkills") {
			inputSname.value = item.mrSkills;
		}
		if(optionItem.value == "mrPrefers") {
			inputSname.value = item.mrPrefers;
		}
	} else if(kind == "industry") {
		if(optionItem.value == "miLargeCategory") {
			inputSname.value = item.miLargeCategory;
		}
		if(optionItem.value == "miMiddleCategory") {
			inputSname.value = item.miMiddleCategory;
		}
		if(optionItem.value == "miCode") {
			inputSname.value = item.miCode;
		}
	} else if(kind == "reports") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
	} else if(kind == "memo") {
		if(optionItem.value == "userId") {
			inputSname.value = item.userId;
		}
	} else {
		console.log("Error search in select");
	}
}
