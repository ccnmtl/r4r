from django.contrib.auth.mixins import LoginRequiredMixin
from django.contrib.auth.models import User
from django.utils.decorators import method_decorator
from django.views.generic import TemplateView
from django.views.decorators.csrf import ensure_csrf_cookie
from r4r.main.models import Course, Prompt, Team, Hospital, Media, Quiz, Round
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from r4r.main.mixins import IsStaffMixin
from r4r.main.serializers import (
    CourseDetailSerializer, CourseListSerializer, HospitalSerializer,
    TeamSerializer, UserSerializer, PromptSerializer,
    HospitalBriefSerializer, MediaSerializer, QuizSerializer, RoundSerializer
)
from r4r.main.permissions import (
    IsSuperuserOrReadOnlyAuth, IsStaffOrReadOnlyAuth
)


class UserViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows users to be viewed or edited.
    """

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsSuperuserOrReadOnlyAuth]

    @action(methods=['GET'], detail=True,
            permission_classes=[IsSuperuserOrReadOnlyAuth])
    def courses(self, request, pk=None):
        user = self.get_object()

        #  GET instructor courses
        courses = Course.objects.filter(instructors=user).distinct()
        #  ADD student courses
        courses.union(Course.objects.filter(pk__in=Hospital.objects.filter(
            pk__in=Team.objects.filter(members=user).distinct())))

        serializer = CourseListSerializer(
            courses, many=True, context={'request': request})
        return Response(serializer.data)


class CourseViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows courses to be viewed or edited.
    """

    queryset = Course.objects.all()
    serializer_class = CourseDetailSerializer
    permission_classes = [IsSuperuserOrReadOnlyAuth]

    @action(methods=['GET'], detail=True,
            permission_classes=[IsSuperuserOrReadOnlyAuth])
    def hospitals(self, request, pk=None):
        course = self.get_object()

        #  GET instructor courses
        hospitals = Hospital.objects.filter(course=course).distinct()

        serializer = HospitalBriefSerializer(
            hospitals, many=True, context={'request': request})
        return Response(serializer.data)

    def list(self, request):
        queryset = Course.objects.all()
        serializer = CourseListSerializer(
            queryset, many=True, context={'request': request})
        return Response(serializer.data)


class HospitalViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows courses to be viewed or edited.
    """

    queryset = Hospital.objects.all()
    serializer_class = HospitalSerializer
    permission_classes = [IsSuperuserOrReadOnlyAuth]

    @action(methods=['GET'], detail=True,
            permission_classes=[IsStaffOrReadOnlyAuth])
    def prompts(self, request, pk=None):
        hospital = self.get_object()

        #  GET instructor courses
        prompts = Prompt.objects.filter(hospital=hospital).distinct()

        serializer = PromptSerializer(
            prompts, many=True, context={'request': request})
        return Response(serializer.data)


class PromptViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows courses to be viewed or edited.
    """

    queryset = Prompt.objects.all()
    serializer_class = PromptSerializer
    permission_classes = [IsStaffOrReadOnlyAuth]

    @action(methods=['GET'], detail=True,
            permission_classes=[IsStaffOrReadOnlyAuth])
    def media(self, request, pk=None):
        prompt = self.get_object()

        #  GET instructor courses
        prompts = Media.objects.filter(prompts__id=prompt).distinct()

        serializer = MediaSerializer(
            prompts, many=True, context={'request': request})
        return Response(serializer.data)


class QuizViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows Quizzes to be viewed or edited
    """

    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer
    permission_classes = [IsStaffOrReadOnlyAuth]


class RoundViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows Quizzes to be viewed or edited
    """

    queryset = Round.objects.all()
    serializer_class = RoundSerializer
    permission_classes = [IsStaffOrReadOnlyAuth]


class TeamViewSet(IsStaffMixin, LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint that allows teams to be viewed or edited.
    """

    queryset = Team.objects.all()
    serializer_class = TeamSerializer
    permission_classes = [IsStaffOrReadOnlyAuth]


class MediaViewSet(LoginRequiredMixin, viewsets.ModelViewSet):
    """
    API endpoint to access static media uploads
    """

    queryset = Media.objects.all()
    serializer_class = MediaSerializer
    permission_classes = [IsStaffOrReadOnlyAuth]


class EnsureCsrfCookieMixin(object):
    '''
    Ensures that the CSRF cookie will be passed to the client.
    NOTE:
        This should be the left-most mixin of a view.
    '''

    @method_decorator(ensure_csrf_cookie)
    def dispatch(self, *args, **kwargs):
        return super(EnsureCsrfCookieMixin, self).dispatch(*args, **kwargs)


class BaseView(EnsureCsrfCookieMixin, LoginRequiredMixin, TemplateView):
    template_name = 'main/index.html'
