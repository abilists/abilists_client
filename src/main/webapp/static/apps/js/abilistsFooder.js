
	function notify(text) {
		var notifications = document.querySelector('.notifications');
		if (!notifications) {
			return;
		}
		var notification = document.createElement('li');
		notification.textContent = text;
		notification.style.left = '320px';
		notifications.appendChild(notification);
		setTimeout(function() {
			notification.style.transition = 'left 300ms';
			notification.style.left = '0px';
		}, 10);
		setTimeout(function() {
			notification.style.transition = 'left 200ms';
			notification.style.left = '320px';
			setTimeout(function() {
				slideUpEl(notification, 100);
				setTimeout(function() {
					if (notification.parentNode) {
						notification.parentNode.removeChild(notification);
					}
				}, 100);
			}, 200);
		}, 10000);
	}
