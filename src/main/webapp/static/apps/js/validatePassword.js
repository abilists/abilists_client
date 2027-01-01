
function validateConfirmePassword() {
	var currentPwdId = document.getElementById("currentPwdId");
	var passwordId = document.getElementById("passwordId");
	var password2Id = document.getElementById("password2Id");

	if(currentPwdId){
		if(isEmpty(currentPwdId.value)){
			currentPwdId.style.border = "1px solid red";
	        return false;
		} else {
			currentPwdId.style.border = "";
		}
	}

	if(isEmpty(passwordId.value)){
		passwordId.style.border = "1px solid red";
        return false;
	} else {
		passwordId.style.border = "";
	}

	if(isEmpty(password2Id.value)){
		password2Id.style.border = "1px solid red";
        return false;
	} else {
		password2Id.style.border = "";
	}

	if(passwordId.value != password2Id.value){
		password2Id.style.border = "1px solid red";
		showPopoverEl(password2Id);
        return false;
	}
	return true;
}