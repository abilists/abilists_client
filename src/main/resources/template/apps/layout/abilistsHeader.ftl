	<head>
	<#include "/apps/common/header.ftl"/>

	<!-- Custom styles for this template -->
	<#include "/apps/common/headerCss.ftl"/>

    <link href="${configBean.contextPath?if_exists}${staticAsset('/static/apps/css/title.css')}" rel="stylesheet">
    <link href="${configBean.contextPath?if_exists}${staticAsset('/static/apps/css/image/thumbnail.css')}" rel="stylesheet">
    <link href="${configBean.contextPath?if_exists}${staticAsset('/static/apps/css/form.css')}" rel="stylesheet">

	<#include "/apps/common/bgImageCss.ftl"/>
	
	</head>