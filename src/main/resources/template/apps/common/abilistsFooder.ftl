
	<script type="text/javascript">
	window.onload = function() {
		hideEl('loading');
	}
	/* Show the complete message to save.*/
	var ecompany = document.getElementById("completeId");
	<#if save??>
		ecompany.style.display = "";
		<#if "completed" == "${save?if_exists}">
		function fadeOutCompleted() {
			fadeOut(ecompany);
		}
		addLoadEvent(fadeOutCompleted);
		</#if>
	</#if>
<#-- This is the option which push notification -->
<#if optionsList[4]??><#if optionsList[4].uoValue == "1">
	var liMain;
	var dadgeId = document.getElementById("dadgeId");
	var notiListId = document.getElementById("notiListId");
	function pushNotiAjax() {
		var cdata = '{}';
		var curl = "${configBean.contextPath?if_exists}/noti/sltPushNoticeAjax";
		var cresult = requestbyAjax(curl,cdata);

		if(cresult) {
			var notiSize = cresult.length;
			if (notiSize > 0) {
				dadgeId.innerHTML = notiSize; 
				dadgeId.style.backgroundColor="#ff0000";
			}

			// Remove the child li tags
			notiListId.innerHTML = "";
			// Append the new notification data list
			for (i = 0; i < notiSize; i++) {
				makeNoti(cresult[i]);
			}

			// Append the lasted link to see the all notification.
			var liAllNotice = document.createElement("LI");
			liAllNotice.setAttribute("style", "background-color: #e8f1f9;");
			var aAHtml = '<a class="text-center" href="${configBean.contextPath?if_exists}/notice/sltNoticeList"><strong><@spring.message "notice.menu.all.view"/></strong></a>';
			liAllNotice.innerHTML = aAHtml;
			notiListId.appendChild(liAllNotice);
			
			// Append the lasted link to see the all notification.
			var liShowBox = document.createElement("LI");
			var aAHtml = '<a class="text-center" href="${configBean.contextPath?if_exists}/noti/sltNotiForUserList"><strong><@spring.message "noti.menu.noti.showbox"/></strong></a>';
			liShowBox.innerHTML = aAHtml;
			notiListId.appendChild(liShowBox);
			
		}
	}

	setInterval(function () {
    	pushNotiAjax();
    }, 60000);

    function makeNoti(cresult) {
    	liMain = document.createElement("LI");
    	var aEle = document.createElement("A");
    	aEle.setAttribute("href", "${configBean.contextPath?if_exists}" + cresult.unoUrl + '/' + cresult.unoNo);

    	var divAHtml = '<div>';
    	if(cresult.unoKind == "admin") {
    		divAHtml = divAHtml + '<i class="fa fa-info fa-fw"></i>';
    	} else {
    		divAHtml = divAHtml + '<i class="fa fa-commenting-o fa-fw"></i>';
    	}
    	divAHtml = divAHtml + cresult.unoTitle + '... <span class="pull-right text-muted small">';
    	
    	// day - start
		var udtDay = new Date(cresult.updateTime);
		var dd = udtDay.getDate();
		var mm = udtDay.getMonth()+1;
		var yyyy = udtDay.getFullYear();
		if(dd<10){
		    dd='0'+dd
		} 
		if(mm<10){
		    mm='0'+mm
		} 
		var day = yyyy + '-' + mm + '-' + dd;
    	// day - end

		divAHtml = divAHtml + day + '</span></div>';
    	aEle.innerHTML = divAHtml;
    	liMain.appendChild(aEle);
		notiListId.appendChild(liMain);

    	var liLine = document.createElement("LI");
    	liLine.className = "divider";
		notiListId.appendChild(liLine);
    }
</#if></#if>

<#-- This is the option which push notification for new posts -->
<#if optionsList[5]??><#if optionsList[5].uoValue == "1">
	function getNewPostsCntAjax(maxUpsNo) {
		var cdata = '{"upsNo":"' + maxUpsNo + '"}';
		var curl = "${configBean.contextPath?if_exists}/abilists/sltNewPostsCntAjax";
		var cresult = requestbyAjax(curl,cdata);

		if(cresult) {
			notify(cresult);
		}
	}

	function notify(text) {
		var notifications = document.querySelector('.notifications');
		if (!notifications) {
			return;
		}
		var notification = document.createElement('li');
		notification.style.left = '320px';
		notification.style.background = '#777777';
		var notiA = document.createElement('a');
		notiA.href = '${configBean.contextPath?if_exists}/abilists';
		notiA.textContent = '<@spring.message "posts.link.new.title"/>';
		notiA.style.color = '#ffffff';
		var badgeSpan = document.createElement('span');
		badgeSpan.className = 'badge';
		badgeSpan.textContent = text;
		badgeSpan.style.backgroundColor = '#ff0000';
		notiA.appendChild(badgeSpan);
		notification.appendChild(notiA);
		notifications.appendChild(notification);

		setTimeout(function() {
			notification.style.transition = 'left 300ms';
			notification.style.left = '0px';
		}, 10);
		setTimeout(function() {
			notification.style.transition = 'left 200ms';
			notification.style.left = '320px';
			setTimeout(function() {
				slideUpEl(notification, 200);
				setTimeout(function() {
					if (notification.parentNode) {
						notification.parentNode.removeChild(notification);
					}
				}, 200);
			}, 200);
		}, 60000);
	}

	setInterval(function () {
		// Get the last upsNo from the input in hidden
		var maxUpsNoId = document.getElementById('lastMaxUpsId');
		getNewPostsCntAjax(maxUpsNoId.value);
	}, 60000);
</#if></#if>

	</script>

	<!-- Global site tag (gtag.js) - Google Analytics -->
	<script async src="https://www.googletagmanager.com/gtag/js?id=UA-91068545-1"></script>
	<script>
	  window.dataLayer = window.dataLayer || [];
	  function gtag(){dataLayer.push(arguments);}
	  gtag('js', new Date());

	  gtag('config', 'UA-91068545-1');
	</script>
