package kr.happyjob.study.domain.instructor.service;

import kr.happyjob.study.domain.homework.model.SubmissionListVO;
import kr.happyjob.study.domain.instructor.model.ICourseVO;
import kr.happyjob.study.domain.instructor.model.IHomeworkVO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface IHomeworkService {
    int insertHomework(IHomeworkVO vo);
    List<IHomeworkVO> listHomework();
    List<ICourseVO> getCourseListByTeacher(String loginId) throws Exception;
    List<IHomeworkVO>listHomework(String loginId);
    IHomeworkVO detailHomework(int homework_code);
  int updateSubmission(int submissionCode, Integer score, String feedback, String appealReply);
    int countSubmissions(int homework_code);

    void registerHomework(IHomeworkVO vo, List<MultipartFile> files) throws Exception;
    List<SubmissionListVO> getHomeworkSubmissions(int homeworkCode);
    List<SubmissionListVO> listSubmissions(int homeworkCode);
    List<SubmissionListVO> listAllSubmissions(String loginId);

  int deleteHomework(int homeworkCode);
  int deleteHomeworkFile(int homework_code);

  int updateHomework(IHomeworkVO data, List<MultipartFile> file);
}




