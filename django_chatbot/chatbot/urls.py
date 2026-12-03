from django.urls import path

from . import views

urlpatterns = [
    # url (ex: "/login") , view , name
    path("", views.home_page, name="chatbot"),
    path("ct/<slug:hash_id>", views.chat_thread, name="thread"),
    path("ct/delete/<slug:hash_id>", views.delete_thread, name="delete_thread"),
    path("ct/rename/<slug:hash_id>", views.rename_thread, name="rename_thread"),
    path("login/", views.login, name="login"),
    path("register/", views.register, name="register"),
    path("logout/", views.logout, name="logout"),
]
