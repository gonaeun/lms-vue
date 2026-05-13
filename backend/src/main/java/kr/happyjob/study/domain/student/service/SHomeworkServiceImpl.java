package kr.happyjob.study.domain.student.service;
import kr.happyjob.study.domain.instructor.dao.IHomeworkFileDAO;
import kr.happyjob.study.domain.instructor.model.FileVO;
import kr.happyjob.study.domain.student.dao.SHomeworkDAO;
import kr.happyjob.study.domain.student.model.SHomeworkVO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import java.io.File;
import java.util.*;


@Service
public class SHomeworkServiceImpl implements SHomeworkService {


    @Resource(name = "SHomeworkDAO")
    SHomeworkDAO sHomeworkDAO;

    @Resource(name = "homeworkFileDao")
    private IHomeworkFileDAO homeworkFileDao;

	@Value("${file.upload.physical-path-assignments}")
	private String physicalPath;

	@Value("${fileUpload.logical-path-assignments}")
	private String logicalPath;

  @Override
  public int updateAppeal(SHomeworkVO vo) throws Exception {
    /* 컨트롤러로부터 받은 vo(submission_code와 appeal_content 포함)를
       DAO로 전달하여 DB의 내용을 업데이트합니다.
    */
    return sHomeworkDAO.updateAppeal(vo);
  }

    @Override
    public List<SHomeworkVO> getStudentHomeworkList(String loginId) {

        Map<String, Object> param = new HashMap<>();
        param.put("loginId", loginId);
        return sHomeworkDAO.getStudentHomeworkList(loginId);
    }

    @Override
    public SHomeworkVO getHomeworkDetail(int homework_code, String loginId) {
        return sHomeworkDAO.getHomeworkDetail(homework_code, loginId);
    }

    @Override
    public void submitHomework(SHomeworkVO vo, MultipartFile uploadFile) throws Exception {

		String loginId = vo.getLoginID();

		// 1. 기존 제출 여부 확인
		Map<String, Object> param = new HashMap<>();
		param.put("homework_code", vo.getHomework_code());
		param.put("loginId", loginId);

		Integer submissionCode = sHomeworkDAO.findSubmissionCode(param);

		if (submissionCode != null) {
			vo.setSubmission_code(submissionCode);
			sHomeworkDAO.updateSubmission(vo);
			sHomeworkDAO.deleteSubmissionFile(submissionCode);
		} else {
			sHomeworkDAO.insertSubmission(vo);
			submissionCode = vo.getSubmission_code();
		}

		// 2. 실제 파일 저장 (하드코딩 제거 및 경로 수정)
		if (uploadFile != null && !uploadFile.isEmpty()) {

			String originalName = uploadFile.getOriginalFilename();
			String saveName = UUID.randomUUID().toString() + "_" + originalName;

			// 3. 실제 저장될 전체 경로 (물리적 경로 + 파일명)
			File dest = new File(physicalPath + File.separator + saveName);

			// 폴더가 없으면 생성
			if (!dest.getParentFile().exists()) {
				dest.getParentFile().mkdirs();
			}

			// 실제 파일 업로드 실행
			uploadFile.transferTo(dest);

			// 4. file 테이블 insert (FileVO 활용)
			FileVO fileVO = new FileVO();
			fileVO.setName(originalName);
			fileVO.setSize((int) uploadFile.getSize());
			fileVO.setType(originalName.substring(originalName.lastIndexOf(".") + 1));

			// 경로 세팅: DB 조회나 다운로드 시 사용됨
			fileVO.setPhysical_path(dest.getAbsolutePath()); // 절대 경로 저장
			fileVO.setLogical_path(logicalPath + saveName); // 논리 경로 + 파일명

			homeworkFileDao.insertFile(fileVO);

			// 5. 생성된 file_id 가져오기 (MyBatis useGeneratedKeys 필수)
			int fileId = Math.toIntExact(fileVO.getFile_id());

			// 6. homework_file 연결 테이블 insert
			sHomeworkDAO.insertHomeworkFile(
					vo.getHomework_code(),
					submissionCode,
					fileId
			);
		}
	}


    @Override
    public List<SHomeworkVO> getSubmittedHomework(String loginId) {
        return sHomeworkDAO.submittedList(loginId);
    }


    @Override
    public List<SHomeworkVO> getSubmittedResult(String loginId) {
        return sHomeworkDAO.submittedList(loginId);   // ✔ 점수, 피드백 포함
    }


    @Override
    public SHomeworkVO getSubmittedOne(int submissionCode) {
        return sHomeworkDAO.getSubmittedOne(submissionCode);
    }

    @Override
    public Integer findSubmissionCode(int homework_code, String loginId) {
        return 0;
    }

    @Override
    public void updateSubmission(int submission_code) {

    }

    @Override
    public void deleteSubmissionFile(int submission_code) {

    }


}
