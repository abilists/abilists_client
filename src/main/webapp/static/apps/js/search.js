function exceptionKeyByObj(e) {
    if(e.keyCode==37 || e.keyCode==38 || 
    		e.keyCode==39 || e.keyCode==40 ) {
        return false;
    }
    return true;
}

var timeout;
var ajaxLastNum = 0;

function interverKeystroke(e, num, url, ojb) {

	clearTimeout(timeout);
	timeout = setTimeout(function() {
		autoSrhItem(e, num, url, ojb);
	}, 500);

}

/*
// Multi search function
// 1, Local object
// 2. Array number
// 3. Url for the local object
// 4. This
*/
function autoSrhItem(e, num, url, ojb) {

	if(!exceptionKeyByObj(e)) {
		return false;
	}

	onReady(function() {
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
                    		console.log(data);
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
                    			if(ojb.name == "srhContents") {
                    				li.setAttribute("data-value", item.userId);
                    				var str = item.umMemo;
                    				var res = str.substring(0, 30).replace(/<br\s*\/?>/mg, "\n");
                    				li.innerHTML = '<span>' + res + '</span>';
                    			} else {
                    				console.log("Error search in data");
                    			}
                    		},
                    		select: function(item) {
                        		if(ojb.name == "srhContents") {
                    				var str = item.umMemo;
                    				var res = str.substring(0, 30).replace(/<br\s*\/?>/mg, "\n");
                    				inputSname.value = res;
                        		} else {
                        			console.log("Error search in select");
                        		}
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
        xhr.send('{"' + inputSname.getAttribute("name") + '" : "' + inputSname.value + '"}');
	});
}
