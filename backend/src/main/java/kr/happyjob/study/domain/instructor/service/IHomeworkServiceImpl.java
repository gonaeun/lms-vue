package kr.happyjob.study.domain.instructor.service;

import kr.happyjob.study.domain.homework.model.SubmissionListVO;
import kr.happyjob.study.domain.instructor.dao.IHomeworkDAO;
import kr.happyjob.study.domain.instructor.dao.IHomeworkFileDAO;
import kr.happyjob.study.domain.instructor.model.ICourseVO;
import kr.happyjob.study.domain.instructor.model.IHomeworkVO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import java.io.File;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class IHomeworkServiceImpl implements IHomeworkService {

	@Value("${fileUpload.rootPath}")
	private String rootPath;

	@Value("${fileUpload.homeworkPath}")
	private String homeworkPath;

	@Resource(name = "homeworkDAO")
	private IHomeworkDAO IHomeworkDao;

	@Resource(name = "homeworkFileDao")
	private IHomeworkFileDAO homeworkFileDao;

	@Override
	public int insertHomework(IHomeworkVO vo) {
		return IHomeworkDao.insertHomework(vo);
	}

	@Override
	public List<IHomeworkVO> listHomework() {
		return IHomeworkDao.listHomework();
	}

	@Override
	public List<ICourseVO> getCourseListByTeacher(String teacherNm) throws Exception {
		return IHomeworkDao.getCourseListByTeacher(teacherNm);
	}

	@Override
	public List<IHomeworkVO> listHomework(String loginId) {
		return IHomeworkDao.listHomework(loginId);
	}

	@Override
	public IHomeworkVO detailHomework(int homework_code) {
		return IHomeworkDao.detailHomework(homework_code);
	}

	@Value("${file.upload.physical-path-assignments}")
	String physicalPath;
	@Value("${fileUpload.logical-path-assignments}")
	String logicalPath;

	@Override
	@Transactional
	public int updateHomework(IHomeworkVO vo, List<MultipartFile> file) {
		// file이 있을 시, 수정된 파일 등록 전 삭제 진행
		try {
			if (file != null && !file.isEmpty() && !file.get(0).isEmpty()) {
				// 기존 파일 존재 유무 확인
				int count = homeworkFileDao.countHomeworkFile(vo.getHomework_code());
				if (count > 0) deleteHomeworkFile(vo.getHomework_code());

				/* =======================================================
									   파일 등록
				======================================================= */
				// 2) 실제 저장 경로 생성
				String uploadDir = rootPath + File.separator + homeworkPath + File.separator;
				File folder = new File(uploadDir);
				if (!folder.exists()) {
					folder.mkdirs();
				}

				// 3) 파일 저장 + DB 저장
				for (MultipartFile mf : file) {
					if (mf.isEmpty()) continue;

					String original = mf.getOriginalFilename();
					String ext = original.substring(original.lastIndexOf(".") + 1);
					int size = (int) mf.getSize();
					// 1. 저장될 실제 파일명 생성
					String saveName = UUID.randomUUID() + "_" + original;

					// 2. 실제 물리적 저장 경로 (폴더 + 파일명)
					// physicalPath 뒤에 File.separator와 saveName을 반드시 붙여야 합니다.
					String fullPath = physicalPath + File.separator + saveName;
					File saveFile = new File(fullPath);

					// 폴더가 없으면 생성
					if (!saveFile.getParentFile().exists()) {
						saveFile.getParentFile().mkdirs();
					}

					// 실제 파일 저장 실행
					mf.transferTo(saveFile);

					// 4) file 테이블 INSERT
					Map<String, Object> fileData = new HashMap<>();
					fileData.put("size", size);
					fileData.put("type", ext);
					fileData.put("name", original);
					fileData.put("logical_path", logicalPath + saveName); // 논리적 경로도 파일명 포함
					fileData.put("physical_path", fullPath);

					IHomeworkDao.insertFile(fileData);

					// 5) ID 가져오기 (보다 안전한 캐스팅)
					Object fileIdObj = fileData.get("file_id");
					int fileId = Integer.parseInt(String.valueOf(fileIdObj));

					// 6) homework_file INSERT
					Map<String, Object> map = new HashMap<>();
					map.put("type", "HOMEWORK");
					map.put("homework_code", vo.getHomework_code());
					map.put("submission_code", null);
					map.put("file_id", fileId);

					homeworkFileDao.insertHomeworkFile(map);
				}
			}
			return IHomeworkDao.updateHomework(vo);

		} catch (Exception e) {
			System.out.println("Exception : " + e.getMessage());
			throw new RuntimeException(e);
		}
	}

	@Override
	@Transactional
	public int deleteHomeworkFile(int homework_code) {
		try {
			// homework_file 테이블에 타입이 'homework'인 파일이 있는지 확인
			int count = homeworkFileDao.countHomeworkFile(homework_code);

			// 파일이 있을 시
			if (count > 0) {
				// 1. 물리적 파일 삭제 처리
				List<Map<String, Object>> vo = homeworkFileDao.selectFilesByHomework(homework_code); //완료
				if (!vo.isEmpty()) {
					for (Map<String, Object> map : vo) {
						String rootPath = (String) map.get("physical_path");
						File file = new File(rootPath);
						if (file.exists()) {
							boolean flag = file.delete();
							if (!flag) {
								//삭제되지않았으면오류발생
								throw new RuntimeException("파일 삭제 실패");
							}
						}
					}
				}

				// file_id 확인
				int file_id = homeworkFileDao.findFileId(homework_code);
				// 2. homework_file 테이블 정보 삭제
				homeworkFileDao.deleteHomeworkFile(homework_code);

				// file 테이블에 파일이 있는지 확인
				int countFile = homeworkFileDao.countFile(file_id);
				if (countFile > 0)
					// 3. file 테이블 정보 삭제
					return homeworkFileDao.deleteFile(file_id);
				else return 0;
			}

		} catch (Exception e) {
			System.out.println("Exception : " + e.getMessage());
			throw new RuntimeException(e);
		}
		return 0;
	}

  @Override
  @Transactional
  public int deleteHomework(int homework_code) {
    // 1. 제출물 체크
    if (countSubmissions(homework_code) > 0) {
      return 0; // 제출물이 있으면 삭제 중단
    }

    // 2. 파일 삭제 시도 (파일이 있으면 지우고, 없으면 그냥 넘어감)
    deleteHomeworkFile(homework_code);

    // 3. 파일 유무와 상관없이 최종적으로 과제 정보 삭제 실행
    return IHomeworkDao.deleteHomework(homework_code);
  }

	@Override
	public int countSubmissions(int homework_code) {
		return IHomeworkDao.countSubmissions(homework_code);
	}

	@Override
	@Transactional
	public void registerHomework(IHomeworkVO vo, List<MultipartFile> files) throws Exception {

		// 1) 과제 정보 저장
		IHomeworkDao.insertHomework(vo);
		int homework_code = vo.getHomework_code();

		// 2) 실제 저장 폴더 생성 (physicalPath 기준)
		File folder = new File(physicalPath);
		if (!folder.exists()) {
			folder.mkdirs();
		}

		// 3) 파일 저장 + DB 저장
		for (MultipartFile mf : files) {

			if (mf.isEmpty()) continue;

			String original = mf.getOriginalFilename();
			String ext = original.substring(original.lastIndexOf(".") + 1);
			int size = (int) mf.getSize();
			String saveName = UUID.randomUUID() + "_" + original;

			String fullPath = physicalPath + File.separator + saveName;
			File saveFile = new File(fullPath);

			// 실제 물리적 파일 저장 실행
			mf.transferTo(saveFile);

			Map<String, Object> fileData = new HashMap<>();
			fileData.put("size", size);
			fileData.put("type", ext);
			fileData.put("name", original);
			fileData.put("logical_path", logicalPath + saveName);
			fileData.put("physical_path", fullPath);

			// 4) file 테이블 INSERT
			IHomeworkDao.insertFile(fileData);

			int fileId = Integer.parseInt(String.valueOf(fileData.get("file_id")));

			// 5) homework_file INSERT
			Map<String, Object> map = new HashMap<>();
			map.put("type", "HOMEWORK");
			map.put("homework_code", homework_code);
			map.put("submission_code", null);
			map.put("file_id", fileId);

			homeworkFileDao.insertHomeworkFile(map);
		}
	}

  @Override
  public int updateSubmission(int submissionCode, Integer score, String feedback, String appealReply) {
    // DAO의 파라미터 4개짜리 메서드를 호출합니다.
    return IHomeworkDao.updateSubmission(submissionCode, score, feedback, appealReply);
  }

	@Override
	public List<SubmissionListVO> getHomeworkSubmissions(int homework_Code) {
		return IHomeworkDao.selectHomeworkSubmissions(homework_Code);

	}

	@Override
	public List<SubmissionListVO> listSubmissions(int homework_Code) {
		return IHomeworkDao.selectHomeworkSubmissions(homework_Code);
	}

	@Override
	public List<SubmissionListVO> listAllSubmissions(String loginId) {
		return IHomeworkDao.selectAllSubmissions(loginId);
	}



}
