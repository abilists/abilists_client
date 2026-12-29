			<li <#if model??><#if model.navi??><#if model.navi == "notice">class="active"</#if></#if></#if>>
				<a class="dropdown-toggle navi-bar" data-bs-toggle="dropdown" href="#">
					<span class="glyphicon glyphicon-bell top-icon" ></span> <span id="dadgeId" class="badge" style="vertical-align: text-bottom; <#if notice??><#if 0 < notice.userNoticeCnt>background-color: #ff0000;</#if></#if>"><#if notice??>${notice.userNoticeCnt?c}</#if></span>
				</a>
                <ul id="notiListId" class="dropdown-menu dropdown-noti">

                <#if notice??>
                <#if notice.userNoticeList?has_content>
                <#list notice.userNoticeList as userNotice>
	                <li>
		                <a href="${configBean.contextPath?if_exists}${userNotice.unoUrl?if_exists}/${userNotice.unoNo?c?if_exists}">
		                    <div>
		                    <#if userNotice.unoKind == "admin"><i class="fa fa-info fa-fw"></i><#else><i class="fa fa-commenting-o fa-fw"></i></#if> ${userNotice.unoTitle?if_exists}... <span class="pull-right text-muted small">${userNotice.updateTime?string('dd/MM/yyyy')?if_exists}</span>
		                    </div>
		                </a>
	                </li>
	                <li class="divider"></li>
	            </#list>
                </#if>
                </#if>
	                <li style="background-color: #e8f1f9;">
	                    <a class="text-center" href="${configBean.contextPath?if_exists}/notice/sltNoticeList">
	                        <strong><@spring.message "notice.menu.all.view"/></strong>
	                    </a>
	                </li>
	                <li>
	                    <a class="text-center" href="${configBean.contextPath?if_exists}/noti/sltNotiForUserList">
	                        <strong><@spring.message "noti.menu.noti.showbox"/></strong>
	                    </a>
	                </li>
                </ul>
			</li>
			<li class="dropdown">
				<a href="#" class="dropdown-toggle navi-bar" data-bs-toggle="dropdown" role="button" aria-haspopup="true" aria-expanded="true">
					<img id="mySmallImg" style="border-radius: 4px;" src="${myImgAvatar?if_exists}" height="30" width="30" alt="my picture" /><span class="caret"></span>
				</a>
				<ul class="dropdown-menu">
					<li><a href="${configBean.contextPath?if_exists}/profile/${user.userId?if_exists}"><span class="glyphicon glyphicon-user" ></span> ${user.userName?if_exists} <@spring.message "profile.menu.profile"/></a></li>
					<li><a href="${configBean.contextPath?if_exists}/account"><span class="glyphicon glyphicon-cog top-icon" ></span> <@spring.message "account.menu.settings"/></a></li>
					<li class="divider"></li>
					<li><a href="${configBean.contextPath?if_exists}/admin"><span class="glyphicon glyphicon-lock top-icon" ></span> <@spring.message "navi.title.admin"/></a></li>
					<li class="divider"></li>
					<li><a href="https://www.snstalent.com/home/help" target="_blank"><span class="glyphicon glyphicon-question-sign top-icon" ></span> <@spring.message "navi.title.help"/><span class="sr-only">(current)</span></a></li>
					<li><a href="${configBean.contextPath?if_exists}/login/logout"><span class="glyphicon glyphicon-log-out top-icon" ></span> <@spring.message "login.sign.out"/><span class="sr-only">(current)</span></a></li>
				</ul>
			</li>
